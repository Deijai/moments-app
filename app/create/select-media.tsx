import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCreateMomentStore } from '@/stores/createMomentStore';
import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';

const { width } = Dimensions.get('window');
const GRID_COLUMNS = 3;
const GRID_GAP = 2;
const TILE_SIZE = (width - (GRID_COLUMNS + 1) * GRID_GAP) / GRID_COLUMNS;

type AssetItem = {
    id: string;
    uri: string;
    width?: number;
    height?: number;
};

export default function SelectMedia() {
    const router = useRouter();
    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    const cameraRef = useRef<CameraView>(null);

    const [camPerm, requestCamPerm] = useCameraPermissions();
    const [libPerm, requestLibPerm] = MediaLibrary.usePermissions();

    const [assets, setAssets] = useState<AssetItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [cameraReady, setCameraReady] = useState(false);
    const [flashMode, setFlashMode] = useState<'off' | 'on'>('off');

    const { items, toggleFromUri, addFromUri, clear, setTitle } = useCreateMomentStore();

    useEffect(() => {
        clear();
        setTitle('');
    }, [clear, setTitle]);

    useEffect(() => {
        (async () => {
            if (!camPerm?.granted) await requestCamPerm();
            if (!libPerm?.granted) await requestLibPerm();
        })();
    }, []);

    useEffect(() => {
        (async () => {
            if (!libPerm?.granted) return;

            try {
                setLoading(true);
                const { assets } = await MediaLibrary.getAssetsAsync({
                    first: 100,
                    mediaType: ['photo'],
                    sortBy: [MediaLibrary.SortBy.creationTime],
                });

                setAssets(
                    assets.map((a) => ({
                        id: a.id,
                        uri: a.uri,
                        width: a.width,
                        height: a.height,
                    }))
                );
            } finally {
                setLoading(false);
            }
        })();
    }, [libPerm?.granted]);

    const selectedUris = useMemo(() => items.map((i) => i.uri), [items]);

    async function handleCapture() {
        if (!cameraReady || !cameraRef.current) return;

        try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

            const photo = await cameraRef.current.takePictureAsync({
                quality: 0.9,
                skipProcessing: false,
            });

            if (!photo?.uri) return;

            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            addFromUri(photo.uri, photo.width, photo.height);
        } catch (error) {
            console.error('Capture error:', error);
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
    }

    async function handlePickFromGallery() {
        try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsMultipleSelection: true,
                quality: 0.9,
                selectionLimit: 10,
            });

            if (result.canceled) return;

            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

            // Adiciona todas as fotos selecionadas
            result.assets.forEach((asset) => {
                addFromUri(asset.uri, asset.width, asset.height);
            });
        } catch (error) {
            console.error('Pick from gallery error:', error);
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
    }

    function toggleFlash() {
        Haptics.selectionAsync();
        setFlashMode(prev => prev === 'off' ? 'on' : 'off');
    }

    const canNext = items.length > 0;

    if (!camPerm || !libPerm) {
        return (
            <SafeAreaView style={[styles.container, styles.center, { backgroundColor: theme.colors.background }]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </SafeAreaView>
        );
    }

    if (!camPerm.granted || !libPerm.granted) {
        return (
            <SafeAreaView style={[styles.container, styles.center, { backgroundColor: theme.colors.background }]}>
                <View style={styles.permissionContainer}>
                    <Ionicons name="camera-outline" size={64} color={theme.colors.text2} />
                    <Text style={[styles.permTitle, { color: theme.colors.text }]}>
                        Camera & Photos Access
                    </Text>
                    <Text style={[styles.permSubtitle, { color: theme.colors.text2 }]}>
                        We need access to your camera and photo library to create moments
                    </Text>
                    <Pressable
                        onPress={async () => {
                            await requestCamPerm();
                            await requestLibPerm();
                        }}
                        style={({ pressed }) => [
                            styles.permBtn,
                            { backgroundColor: theme.colors.primary, opacity: pressed ? 0.85 : 1 },
                        ]}
                    >
                        <Text style={styles.permBtnText}>Grant Permissions</Text>
                    </Pressable>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView
            style={[styles.container, { backgroundColor: theme.colors.background }]}
            edges={['top']}
        >
            {/* Header com botão voltar e selecionados */}
            <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
                <Pressable
                    onPress={() => router.back()}
                    style={({ pressed }) => [
                        styles.headerBtn,
                        { opacity: pressed ? 0.6 : 1 },
                    ]}
                >
                    <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
                </Pressable>

                <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
                    {items.length > 0 ? `${items.length} selected` : 'Select Photos'}
                </Text>

                <View style={{ width: 40 }} />
            </View>

            {/* Camera preview com overlay */}
            <View style={styles.cameraContainer}>
                <CameraView
                    ref={cameraRef}
                    style={StyleSheet.absoluteFillObject}
                    facing="back"
                    flash={flashMode}
                    onCameraReady={() => setCameraReady(true)}
                />

                {/* Overlay controls */}
                <View style={styles.cameraOverlay}>
                    <Pressable
                        onPress={toggleFlash}
                        style={({ pressed }) => [
                            styles.cameraControl,
                            { opacity: pressed ? 0.7 : 1 },
                        ]}
                    >
                        <Ionicons
                            name={flashMode === 'on' ? 'flash' : 'flash-off'}
                            size={22}
                            color="#fff"
                        />
                    </Pressable>
                </View>

                {/* Bottom controls */}
                <View style={styles.bottomControls}>
                    {/* Botão de galeria */}
                    <Pressable
                        onPress={handlePickFromGallery}
                        style={({ pressed }) => [
                            styles.galleryBtn,
                            { opacity: pressed ? 0.7 : 1 }
                        ]}
                    >
                        <Ionicons name="images" size={28} color="#fff" />
                    </Pressable>

                    {/* Shutter button */}
                    <Pressable
                        onPress={handleCapture}
                        style={({ pressed }) => [
                            styles.shutterOuter,
                            { transform: [{ scale: pressed ? 0.95 : 1 }] }
                        ]}
                        disabled={!cameraReady}
                    >
                        <View style={[
                            styles.shutterInner,
                            { opacity: cameraReady ? 1 : 0.5 }
                        ]} />
                    </Pressable>

                    {/* Espaço vazio para simetria */}
                    <View style={{ width: 54 }} />
                </View>
            </View>

            {/* Gallery grid */}
            <View style={styles.galleryContainer}>
                <View style={styles.galleryHeader}>
                    <Text style={[styles.galleryTitle, { color: theme.colors.text }]}>
                        Recent Photos
                    </Text>
                    {assets.length > 0 && (
                        <Text style={[styles.gallerySubtitle, { color: theme.colors.text2 }]}>
                            Tap to select • Long press on timeline
                        </Text>
                    )}
                </View>

                {loading ? (
                    <View style={[styles.center, { paddingVertical: 60 }]}>
                        <ActivityIndicator size="small" color={theme.colors.primary} />
                    </View>
                ) : (
                    <FlatList
                        data={assets}
                        keyExtractor={(it) => it.id}
                        numColumns={GRID_COLUMNS}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.gridContent}
                        renderItem={({ item }) => {
                            const idx = selectedUris.indexOf(item.uri);
                            const isSelected = idx >= 0;
                            const selectedOrder = isSelected ? idx + 1 : null;

                            return (
                                <Pressable
                                    onPress={() => {
                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                        toggleFromUri(item.uri, item.width, item.height);
                                    }}
                                    style={({ pressed }) => [
                                        styles.gridItem,
                                        {
                                            width: TILE_SIZE,
                                            height: TILE_SIZE,
                                            opacity: pressed ? 0.8 : 1,
                                        }
                                    ]}
                                >
                                    <Image
                                        source={{ uri: item.uri }}
                                        style={styles.gridImage}
                                    />

                                    {/* Selection overlay */}
                                    {isSelected && (
                                        <View style={styles.selectedOverlay}>
                                            <View style={[styles.checkBadge, { backgroundColor: theme.colors.primary }]}>
                                                <Text style={styles.checkText}>{selectedOrder}</Text>
                                            </View>
                                        </View>
                                    )}

                                    {/* Border when selected */}
                                    {isSelected && (
                                        <View style={[styles.selectedBorder, { borderColor: theme.colors.primary }]} />
                                    )}
                                </Pressable>
                            );
                        }}
                    />
                )}
            </View>

            {/* Footer com preview e botão Next */}
            {canNext && (
                <View style={[styles.footer, {
                    backgroundColor: theme.colors.tabBg,
                    borderTopColor: theme.colors.border
                }]}>
                    <FlatList
                        data={items}
                        keyExtractor={(it) => it.id}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.footerList}
                        renderItem={({ item, index }) => (
                            <Pressable
                                onPress={() => {
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                    toggleFromUri(item.uri, item.width, item.height);
                                }}
                                style={({ pressed }) => [
                                    styles.footerThumb,
                                    { opacity: pressed ? 0.7 : 1 }
                                ]}
                            >
                                <Image source={{ uri: item.uri }} style={styles.footerImage} />
                                <View style={[styles.footerBadge, { backgroundColor: theme.colors.primary }]}>
                                    <Text style={styles.footerBadgeText}>{index + 1}</Text>
                                </View>
                                {/* X para remover */}
                                <View style={styles.removeBtn}>
                                    <Ionicons name="close-circle" size={20} color="#fff" />
                                </View>
                            </Pressable>
                        )}
                    />

                    <Pressable
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                            router.push('/create/edit-moment');
                        }}
                        style={({ pressed }) => [
                            styles.nextBtn,
                            {
                                backgroundColor: theme.colors.primary,
                                opacity: pressed ? 0.85 : 1,
                            },
                        ]}
                    >
                        <Text style={styles.nextBtnText}>Next</Text>
                        <Ionicons name="arrow-forward" size={18} color="#fff" />
                    </Pressable>
                </View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    center: {
        alignItems: 'center',
        justifyContent: 'center',
    },

    // Permission screen
    permissionContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 32,
        gap: 16,
    },
    permTitle: {
        fontSize: 20,
        fontWeight: '700',
        textAlign: 'center',
        marginTop: 8,
    },
    permSubtitle: {
        fontSize: 14,
        fontWeight: '500',
        textAlign: 'center',
        lineHeight: 20,
    },
    permBtn: {
        marginTop: 8,
        height: 50,
        paddingHorizontal: 32,
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
    },
    permBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },

    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    headerBtn: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '600',
    },

    // Camera
    cameraContainer: {
        height: 340,
        backgroundColor: '#000',
        position: 'relative',
    },
    cameraOverlay: {
        position: 'absolute',
        top: 16,
        right: 16,
        gap: 12,
    },
    cameraControl: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(0,0,0,0.4)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    bottomControls: {
        position: 'absolute',
        bottom: 24,
        left: 0,
        right: 0,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        paddingHorizontal: 40,
    },
    galleryBtn: {
        width: 54,
        height: 54,
        borderRadius: 27,
        backgroundColor: 'rgba(0,0,0,0.4)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    shutterOuter: {
        width: 70,
        height: 70,
        borderRadius: 35,
        borderWidth: 4,
        borderColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.1)',
    },
    shutterInner: {
        width: 58,
        height: 58,
        borderRadius: 29,
        backgroundColor: '#fff',
    },

    // Gallery
    galleryContainer: {
        flex: 1,
    },
    galleryHeader: {
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    galleryTitle: {
        fontSize: 15,
        fontWeight: '700',
    },
    gallerySubtitle: {
        fontSize: 12,
        fontWeight: '500',
        marginTop: 2,
    },
    gridContent: {
        gap: GRID_GAP,
        paddingHorizontal: GRID_GAP,
    },
    gridItem: {
        marginBottom: GRID_GAP,
        marginRight: GRID_GAP,
        borderRadius: 4,
        overflow: 'hidden',
        position: 'relative',
    },
    gridImage: {
        width: '100%',
        height: '100%',
    },
    selectedOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.2)',
        alignItems: 'flex-end',
        justifyContent: 'flex-start',
        padding: 8,
    },
    selectedBorder: {
        ...StyleSheet.absoluteFillObject,
        borderWidth: 3,
        borderRadius: 4,
    },
    checkBadge: {
        width: 24,
        height: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    checkText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '700',
    },

    // Footer
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingRight: 16,
        borderTopWidth: StyleSheet.hairlineWidth,
        gap: 12,
    },
    footerList: {
        paddingLeft: 16,
        gap: 8,
    },
    footerThumb: {
        width: 50,
        height: 50,
        borderRadius: 8,
        overflow: 'hidden',
        position: 'relative',
    },
    footerImage: {
        width: '100%',
        height: '100%',
    },
    footerBadge: {
        position: 'absolute',
        top: 4,
        right: 4,
        width: 18,
        height: 18,
        borderRadius: 9,
        alignItems: 'center',
        justifyContent: 'center',
    },
    footerBadgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: '700',
    },
    removeBtn: {
        position: 'absolute',
        bottom: 4,
        left: 4,
    },
    nextBtn: {
        height: 44,
        paddingHorizontal: 20,
        borderRadius: 22,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    nextBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
});