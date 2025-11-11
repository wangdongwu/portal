import {
    AppManager,
    BaseComponent,
    BaseComponentProps,
    ComponentEvent,
    emojiPlayerModel,
    HeadTurnComponent,
    SoundLocalizationComponent,
    triggerManager,
    WakeupAndPreWakeupStartCheckComponent,
    RegisterComponent,
    StandardFaceTrackComponent
} from 'orionos-eve-core';
import React, { Fragment } from 'react';
import {
    DeviceEventEmitter,
    EmitterSubscription, Image,
    KeyboardAvoidingView,
    Modal,
    NativeSyntheticEvent,
    StyleProp,
    TouchableNativeFeedback,
    View,
    ViewStyle,
    WebView,
    WebViewMessageEventData
} from 'react-native';
import { observer } from 'mobx-react';
import { Camera } from './components/Camera';
import { MainTrigger } from './MainTrigger';
import { MainViewModel } from './MainViewModel';
import { MainVoice } from './MainVoice';
import { Log } from './Log';
import { EnvSelect } from './components/EnvSelect';
import { Env } from '../../config';
import { readFileAndConvertToBase64 } from './fileUtil';
import { PostMessageResponseDataType } from './types';
import { showToast } from './toast';

//注册trigger跳转，必须添加，否则trigger无效
triggerManager.addTrigger(new MainTrigger());

const l = new Log('MainScreen');

const modalRootViewStyle: StyleProp<ViewStyle> = {
    padding: 0,
    margin: 0,
    borderWidth: 0,
    width: '100%',
    height: '100%'
    // backgroundColor: '#dbef25'
};

const maskStyle: StyleProp<ViewStyle> = {
    padding: 0,
    margin: 0,
    borderWidth: 0,
    flex: 1,
    width: '100%',
    height: '100%',
    position: 'absolute',
    left: 0,
    top: 0,
    backgroundColor: '#262E3D',
    zIndex: 9999
};

const IMG_MAP = {
    mask: require('../../img/mask.png')
};

const injectedJavaScript = `window.supportReactNativePostMessage=true;`;

const HEART_BEAT_INTERVAL = 15000;

/**
 * 功能UI界面
 */
@observer
export class MainScreen extends BaseComponent<BaseComponentProps, MainViewModel, MainVoice> {
    public viewModel: MainViewModel;
    private playerTouchedListener: EmitterSubscription;
    // 计时器句柄
    private timerId: any = null;

    public constructor(props: BaseComponentProps) {
        super(props);
        l.log('init::::::', props);
        l.log('appConfig =', AppManager.getAppConfig());

        this.viewModel = new MainViewModel();
        let voice = new MainVoice(this.viewModel);
        //关联ViewModel及Voice的生命周期到当前界面上
        this.setViewModel(this.viewModel);
        this.setVoice(voice);
        this.viewModel.setInitDateTime(new Date().getTime());

        const initUserText = props?.navigation?.state?.params?.result?.userText;
        if (initUserText) {
            this.viewModel.setInitUserText(initUserText);
            if (initUserText === 'DEVENVLAUNCH') {
                this.viewModel.switchEnv('dev');
            } else if (initUserText === 'PREENVLAUNCH') {
                this.viewModel.switchEnv('pre');
            } else if (initUserText === 'PRODENVLAUNCH') {
                this.viewModel.switchEnv('prod');
            }
        }
        // 监听大眼睛点击事件, 可以关闭大眼睛
        this.playerTouchedListener = DeviceEventEmitter.addListener('EVENT_PLAYER_TOUCHED', () => {
            l.log('监听到了 EVENT_PLAYER_TOUCHED 事件');
            emojiPlayerModel.setShow(false);
        });

        // 绑定this
        this.onMessage = this.onMessage.bind(this);
        this.onClickMask = this.onClickMask.bind(this);
        this.onSelectEnv = this.onSelectEnv.bind(this);
        this.exit = this.exit.bind(this);
        this.onFinishHeadTurnComponent = this.onFinishHeadTurnComponent.bind(this);
        this.onFinishSoundLocalization = this.onFinishSoundLocalization.bind(this);
        this.onStatusUpdateStandardFaceTrackComponent = this.onStatusUpdateStandardFaceTrackComponent.bind(this);
        this.onFinishStandardFaceTrackComponent = this.onFinishStandardFaceTrackComponent.bind(this);
        this.onStatusUpdateWakeupAndPreWakeupStartCheckComponent = this.onStatusUpdateWakeupAndPreWakeupStartCheckComponent.bind(this);
        this.onFinishWakeupAndPreWakeupStartCheckComponent = this.onFinishWakeupAndPreWakeupStartCheckComponent.bind(this);
        this.onFinishRegisterComponent = this.onFinishRegisterComponent.bind(this);
    }

    public componentDidMount() {
        l.log('componentDidMount');
        //重写界面的didMount，必须调用super
        super.componentDidMount();
        this.timerId = setInterval(() => {
            const now = new Date().getTime();
            const last = this.viewModel.getHeartbeat();
            if (now - last > HEART_BEAT_INTERVAL * 2) {
                showToast(`超时退出`);
                this.viewModel.exit();
            } else {
                this.viewModel.pushMessageToWeb(PostMessageResponseDataType.opkBridgeHeartbeat, now);
            }
        }, HEART_BEAT_INTERVAL);
    }

    public componentWillUnmount() {
        l.log('componentWillUnmount');
        //重写界面的Unmount，必须调用super
        super.componentWillUnmount();
        clearInterval(this.timerId);
        // 移除自己注册的大眼睛点击事件监听
        this.playerTouchedListener.remove();
        // // 关闭文字上屏
        // (global as any).recognition.setShow(false);
        // 关闭长拾音
        // speechApi.setRecognizeMode(false);
        // 关闭语音拾取
        // speechApi.setRecognizable(false);
    }

    public onMessage(event: NativeSyntheticEvent<WebViewMessageEventData>) {
        const data: string = event.nativeEvent.data;
        // l.log('Webview:onMessage:', data);
        this.viewModel.onMessage(data);
    }

    public onClickMask() {
        l.log('触发onClickMask');
        this.viewModel.closeMask();
        l.log(`手动关闭mask,距离启动耗时: ${new Date().getTime() - this.viewModel.getInitDateTime()} ms`);
    }

    public onSelectEnv(env: Env) {
        this.viewModel.switchEnv(env);
    }

    public exit() {
        this.viewModel.exit();
    }

    /**
     * HeadTurnComponent 组件的 onFinish 监听
     * @return boolean 如果返回false,则代表由系统接管(此时可能会自动播放一些错误提示信息语音)
     */
    public onFinishHeadTurnComponent(result?: ComponentEvent): boolean {
        l.log('onFinishHeadTurnComponent', result);
        this.viewModel.setRenderHeadTurnComponent(false);
        this.viewModel.pushMessageToWeb(PostMessageResponseDataType.opkOnFinishHeadTurn, result);
        return true;
    }

    /**
     * SoundLocalizationComponent 组件的 onFinish 监听
     * @return boolean 如果返回false,则代表由系统接管(此时可能会自动播放一些错误提示信息语音)
     */
    public onFinishSoundLocalization(result?: ComponentEvent): boolean {
        l.log('onFinishSoundLocalization', result);
        this.viewModel.setRenderSoundLocalizationComponent(false);
        this.viewModel.pushMessageToWeb(PostMessageResponseDataType.opkOnFinishSoundLocalization, result);
        return true;
    }

    /**
     * StandardFaceTrackComponent 组件的 onStatusUpdate 监听
     * @return boolean 如果返回false,则代表由系统接管(此时可能会自动播放一些错误提示信息语音)
     */
    public onStatusUpdateStandardFaceTrackComponent(result?: ComponentEvent): boolean {
        l.log('onStatusUpdateStandardFaceTrackComponent', result);
        this.viewModel.pushMessageToWeb(PostMessageResponseDataType.opkOnStatusUpdateStandardFaceTrack, result);
        return true;
    }

    /**
     * StandardFaceTrackComponent 组件的 onFinish 监听
     * @return boolean 如果返回false,则代表由系统接管(此时可能会自动播放一些错误提示信息语音)
     */
    public onFinishStandardFaceTrackComponent(result?: ComponentEvent): boolean {
        l.log('onFinishStandardFaceTrackComponent', result);
        this.viewModel.setRenderStandardFaceTrackComponent(false);
        this.viewModel.pushMessageToWeb(PostMessageResponseDataType.opkOnFinishStandardFaceTrack, result);
        return true;
    }

    /**
     * 唤醒及预唤醒检测 组件的 onStatusUpdate 监听
     * @param result 其值大概是这样的: {"data":"/storage/emulated/0/Download/vision_picture/0_face_M_ss_0_w_273_h_313_ypr_-3_-4_-2_avg_105_std_64_normal_81_blur_0_hide_18_light_0_profile_0_back_0_mask_0_2025-03-21_09-45-10.129.jpg","extraData":"","status":32720006,"id":7}
     * @return boolean 如果返回false,则代表由系统接管
     */
    public onStatusUpdateWakeupAndPreWakeupStartCheckComponent(result?: ComponentEvent): boolean {
        l.log('onStatusUpdateWakeupAndPreWakeupStartCheckComponent', result);
        const ext: Record<any, any> = {};
        const handle = async () => {
            if (result && result.data) {
                ext.dataBase64 = await readFileAndConvertToBase64(result.data, false);
            }
        };
        handle().finally(() => {
            this.viewModel.pushMessageToWeb(PostMessageResponseDataType.opkOnStatusUpdateWakeupAndPreWakeup, { ...result, ...ext });
        });
        return true;
    }

    /**
     * 唤醒及预唤醒检测 组件的 onFinish 监听
     * @param result 其值大概是这样的: {"data":"{\"age\":35,\"angle\":0,\"angleInView\":0.0,\"avatar_url\":\"\",\"bodyX\":0,\"bodyY\":0,\"bodyheight\":0,\"bodywidth\":0,\"distance\":0.0,\"faceAngleX\":0.0,\"faceAngleY\":0.0,\"faceRegisterTime\":\"\",\"faceX\":0,\"faceY\":0,\"faceheight\":0,\"facewidth\":0,\"fake_face\":false,\"gender\":\"female\",\"glasses\":0,\"headSpeed\":0,\"id\":0,\"isNewUser\":false,\"isStaff\":false,\"latency\":0,\"mouthmove_score\":0.0,\"mouthstate\":0,\"name\":\"\",\"other_face\":false,\"quality\":\"0\",\"remoteFaceId\":\"\",\"remoteReqId\":\"e1926c0d22210ea33e12826c3031c7bb\",\"remoteWakeupId\":\"\",\"role\":\"stranger\",\"role_id\":11,\"staff_dept\":\"\",\"staff_job\":\"\",\"staff_mobile\":\"\",\"timestamp\":1742522849390,\"ukfBodyOmega\":0.0,\"ukfBodyVel\":0.0,\"userId\":\"\",\"with_body\":false,\"with_face\":false}","extraData":"","status":32610001,"id":5}
     * @return boolean 如果返回false,则代表由系统接管
     */
    public onFinishWakeupAndPreWakeupStartCheckComponent(result?: ComponentEvent): boolean {
        l.log('onFinishWakeupAndPreWakeupStartCheckComponent', result);
        this.viewModel.setRenderWakeupAndPreWakeupStartCheckComponent(false);
        this.viewModel.pushMessageToWeb(PostMessageResponseDataType.opkOnFinishWakeupAndPreWakeup, result);
        return true;
    }

    /**
     * 人脸注册（默认不可用，需申请签协议） 组件的 onFinish 监听
     * @param result 其值大概是
     * @return boolean 如果返回false,则代表由系统接管
     */
    public onFinishRegisterComponent(result?: ComponentEvent): boolean {
        l.log('onFinishRegisterComponent', result);
        this.viewModel.setRenderFaceRegisterComponent(false);
        this.viewModel.pushMessageToWeb(PostMessageResponseDataType.opkOnFinishRegisterFace, result);
        return true;
    }

    public render() {
        l.log('render');
        // Webview 组件文档 https://github.com/reactnativecn/react-native-website/blob/production/archived_docs/version-0.59/webview.md
        // Modal 组件文档 https://github.com/reactnativecn/react-native-website/blob/production/archived_docs/version-0.59/modal.md
        return (
            !this.viewModel.getEnv() ? <EnvSelect onSelect={this.onSelectEnv} exit={this.exit} /> :
                <View style={{ flex: 1 }}>
                    <KeyboardAvoidingView behavior="padding" enabled={true} style={{ flex: 1 }} key="k01">
                        <WebView
                            ref={this.viewModel.webViewRef}
                            source={{ uri: this.viewModel.getUrl() }}
                            originWhitelist={['*']}
                            onMessage={this.onMessage}
                            style={{ flex: 1 }}
                            injectedJavaScript={injectedJavaScript}
                            javaScriptEnabled={true}
                        />
                    </KeyboardAvoidingView>
                    <Modal
                        visible={this.viewModel.getShowCamera()}
                        animationType="slide"
                        transparent={false}
                        onRequestClose={this.viewModel.closeCamera}
                        key="k02"
                    >
                        <View style={modalRootViewStyle}>
                            {this.viewModel.getShowCamera() ?
                                <Camera key="k02_1" viewModel={this.viewModel}></Camera> :
                                <Fragment key="k02_2"></Fragment>
                            }
                        </View>
                    </Modal>
                    {this.viewModel.getRenderHeadTurnComponent() ?
                        <HeadTurnComponent
                            param={this.viewModel.getHeadTurnParam()}
                            onFinish={this.onFinishHeadTurnComponent}
                            key="k03"
                        /> : <Fragment key="k04"></Fragment>
                    }
                    {this.viewModel.getRenderSoundLocalizationComponent() ?
                        <SoundLocalizationComponent
                            param={this.viewModel.getSoundLocalizationParam()}
                            onFinish={this.onFinishSoundLocalization}
                            key="k05"
                        /> : <Fragment key="k06"></Fragment>
                    }
                    {this.viewModel.getRenderStandardFaceTrackComponent() ?
                        <StandardFaceTrackComponent
                            param={this.viewModel.getStandardFaceTrackParam()}
                            onStatusUpdate={this.onStatusUpdateStandardFaceTrackComponent}
                            onFinish={this.onFinishStandardFaceTrackComponent}
                            key="k11"
                        /> : <Fragment key="k12"></Fragment>
                    }
                    {this.viewModel.getRenderWakeupAndPreWakeupStartCheckComponent() ?
                        <WakeupAndPreWakeupStartCheckComponent
                            param={this.viewModel.getWakeupAndPreWakeupStartCheckParam()}
                            onStatusUpdate={this.onStatusUpdateWakeupAndPreWakeupStartCheckComponent}
                            onFinish={this.onFinishWakeupAndPreWakeupStartCheckComponent}
                            key="k07"
                        /> : <Fragment key="k08"></Fragment>
                    }
                    {this.viewModel.getRenderFaceRegisterComponent() ?
                        <RegisterComponent
                            param={this.viewModel.getFaceRegisterParam()}
                            onFinish={this.onFinishRegisterComponent}
                            key="k09"
                        /> : <Fragment key="k10"></Fragment>
                    }
                    {this.viewModel.getMaskVisible() ?
                        <TouchableNativeFeedback onPress={this.onClickMask}>
                            <View key="k9999" style={maskStyle}>
                                <Image
                                    source={IMG_MAP.mask}
                                    style={{
                                        width: '100%',
                                        height: '100%'
                                    }}
                                    resizeMode="cover"
                                />
                            </View>
                        </TouchableNativeFeedback> : <Fragment key="k9998"></Fragment>
                    }
                </View>
        );
    }
}
