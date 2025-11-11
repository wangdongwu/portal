import { Component, RefObject } from 'react';
import React from 'react';
import { Dimensions, Image, TouchableOpacity, View } from 'react-native';
import { ReceptionRegisterCameraView } from 'orionos-eve-core';
import { Log } from '../Log';
import { MainViewModel } from '../MainViewModel';

const IMG_MAP = {
    btnCancel: require('../../../img/btn-cancel.png'),
    btnTake: require('../../../img/btn-take.png')
};

interface CameraProps {
    viewModel: MainViewModel;
}

const l = new Log('components.Camera');

export class Camera extends Component<CameraProps> {
    private cameraView: RefObject<ReceptionRegisterCameraView>;
    private viewModel: MainViewModel;
    private loading: boolean;
    private screenWidth: number;
    private timeoutId: any = null;

    public constructor(props: CameraProps) {
        super(props);
        this.screenWidth = Dimensions.get('screen').width;
        this.loading = false;
        this.cameraView = React.createRef<ReceptionRegisterCameraView>();
        this.viewModel = props.viewModel;
        this.onPreviewState = this.onPreviewState.bind(this);
        this.onCaptureState = this.onCaptureState.bind(this);
        this.onPressTakePicture = this.onPressTakePicture.bind(this);
        this.onPressReturn = this.onPressReturn.bind(this);
        this.calcPx = this.calcPx.bind(this);
    }

    public onPreviewState(state: string) {
        l.log('onPreviewState', state);
        this.timeoutId = setTimeout(() => {
            this.viewModel.closeCamera(null);
        }, 3000);
        this.loading = false;
    }

    // 拍照回调, 参数示例: {"state":"RESULT_SUCCESS","originalImageFile":"/storage/emulated/0/robot/cache/photo821/photo_20241128_152210_573.jpg","compressedFile":"/storage/emulated/0/robot/cache/photo821/photo_20241128_152210_567.jpg"}
    public onCaptureState(state: string, originalImageFile: string, compressedFile: string) {
        l.log('onCaptureState', { state, originalImageFile, compressedFile });
        if (state === ReceptionRegisterCameraView.RESULT_SUCCESS) {
            this.viewModel.closeCamera({ state, originalImageFile, compressedFile });
        } else {
            this.viewModel.closeCamera(null);
        }
        this.loading = false;
    }

    public onPressTakePicture() {
        if (this.loading) return;
        this.loading = true;
        this.cameraView.current?.takePicture();
    }

    public onPressReturn() {
        this.viewModel.closeCamera(null);
    }

    public componentDidMount() {
        l.log('componentDidMount');
    }

    public componentWillUnmount() {
        l.log('componentWillUnmount');
        clearTimeout(this.timeoutId);
    }

    /**
     * 返回当前屏幕上对应的像素值
     * @param size 在设计稿尺寸为 1920*1080 的条件下的像素值
     */
    public calcPx(size: number) {
        return size * this.screenWidth / 1920;
    }

    public render() {
        l.log('render');
        return (
            <View style={{
                width: '100%',
                height: '100%'
            }}>
                <ReceptionRegisterCameraView
                    ref={this.cameraView}
                    onPreviewState={this.onPreviewState}
                    onCaptureState={this.onCaptureState}
                    style={{
                        width: '100%',
                        height: '100%'
                    }}
                />
                <View style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    width: '100%',
                    height: '100%'
                }}>
                    <View style={{
                        position: 'absolute',
                        width: '100%',
                        left: 0,
                        bottom: this.calcPx(36),
                        flexDirection: 'row',
                        justifyContent: 'center'
                    }}>
                        <TouchableOpacity
                            onPress={this.onPressReturn}
                            activeOpacity={0.7}
                            style={{ marginHorizontal: this.calcPx(50) }}
                        >
                            <Image
                                source={IMG_MAP.btnCancel}
                                style={{
                                    width: this.calcPx(222),
                                    height: this.calcPx(66)
                                }}
                            />
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={this.onPressTakePicture}
                            activeOpacity={0.7}
                            style={{ marginHorizontal: this.calcPx(50) }}
                        >
                            <Image
                                source={IMG_MAP.btnTake}
                                style={{
                                    width: this.calcPx(222),
                                    height: this.calcPx(66)
                                }}
                            />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    }
}
