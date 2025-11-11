import { Dimensions, NativeModules } from 'react-native';
import {
    AppManager,
    EMOJI_TYPE,
    emojiPlayerModel,
    EmojiPlayContent,
    HeadTurnParam,
    SoundLocalizationParam,
    speechApi,
    SystemInfo,
    WakeupAndPreWakeupStartCheckParam,
    RegisterParam,
    StandardFaceTrackParam
} from 'orionos-eve-core';
import Queue from './queue';
import { Log } from './Log';
import {
    BHeadTurnParam,
    BRegisterParam,
    BSoundLocalizationParam,
    BWakeupAndPreWakeupStartCheckParam,
    IdCardResult,
    PostMessageRequestData,
    PostMessageResponseData,
    PostMessageResponseDataType,
    BStandardFaceTrackParam
} from './types';
import { MainViewModel } from './MainViewModel';
import { readFileAndConvertToBase64 } from './fileUtil';
import { parseJsonObj } from './util';
import { playText as _playText } from './eve';

type Ret<T = any> = Pick<PostMessageResponseData<T>, 'data' | 'errMsg'>;
type MRet<T = any> = Promise<Ret<T> | undefined | null | void>;

const l = new Log('BridgeHandler');

// 身份证识别模块SDK
const idm = NativeModules.IDCardModules;

// 所有支持网页端调用的方法定义, 注意: 所有方法的返回值类型为 MRet
abstract class Methods {
    // 检测 bridge 方法是否支持, 入参 data.params.method: 方法名字符串;
    protected abstract canIUse(data: PostMessageRequestData<{ method: string }>): MRet;

    // 退出本opk, 入参:无;
    protected abstract closeWeb(data: PostMessageRequestData<{ showEmoji?: boolean }>): MRet;

    // 跳转任意opk, 入参 data.params = { appKey , result } , 其中appKey是要跳转的目标, result是需要传递给目标的参数, 详见 https://doc.orionstar.com/blog/knowledge-base/%E5%BA%94%E7%94%A8%E5%9F%BA%E7%A1%80%E7%9F%A5%E8%AF%86/#%E5%BA%94%E7%94%A8%E8%B7%B3%E8%BD%AC
    protected abstract openOpk(data: PostMessageRequestData<{ appKey: string; result?: Record<any, any> }>): MRet;

    // 设置是否启用语音识别, data.params = { enable }; enable：是否开启语音识别，true 开启 false 关闭
    protected abstract setRecognizable(data: PostMessageRequestData<{ enable: boolean }>): MRet;

    // 设置是否启用长拾音, data.params = { isContinue}; 是否开启长拾音。true为持续识别，不需要唤醒；false为单次识别，每次需要先唤醒（对机器说：小豹小豹），才能开始语音识别。默认值为false。
    protected abstract setRecognizeMode(data: PostMessageRequestData<{ isContinue: boolean }>): MRet;

    // 播放TTS,  注意：不支持播放 json 格式内容，请尽量避免在TTS文本中使用我们无法支持的长字符串，例如超链接、混乱的字符序列等。这可能会导致程序调用失败。单次tts播放建议在300字内，最高不超过1000，如果文本内容太多可以分段tts播放。
    protected abstract playText(data: PostMessageRequestData<{ text: string; append?: boolean }>): MRet;

    // 停止TTS播放
    protected abstract stopTTS(data: PostMessageRequestData): MRet;

    // 获取 TTS 播放状态
    protected abstract getTtsPlayStatus(data: PostMessageRequestData): MRet;

    // 开启 or 关闭 语音上屏; data.params = { show };  其中show是boolean;
    protected abstract setRecognitionShow(data: PostMessageRequestData<{ show: boolean }>): MRet;

    // 获取 语音上屏 是否处于开启状态
    protected abstract getRecognitionShow(data: PostMessageRequestData): MRet;

    // 拍照, 豹小秘2拍出来的照片是 1280×960 即4比3
    protected abstract takePicture(data: PostMessageRequestData): MRet<null | undefined | {
        originalImage: string;
        compressedImage: string;
    }>;

    // 高拍仪拍照
    protected abstract takeDoc(data: PostMessageRequestData<{
        limit?: number;
        mode: string | null;
    }>): MRet<null | undefined | {
        images: string[];
    }>;

    // 切换遮罩显隐, 入参 data.params = { visible:boolean };
    protected abstract switchMaskVisible(data: PostMessageRequestData<{ visible: boolean }>): MRet;

    // 切换 大眼睛组件 显隐
    protected abstract switchEmojiPlayerShow(data: PostMessageRequestData<{
        show: boolean;
        playerResType?: EMOJI_TYPE;
        emojiPlayContents?: EmojiPlayContent[];
        idleEmojiPlayContents?: EmojiPlayContent[];
    }>): MRet;

    // 获取 opk被用户以语音唤起时的那句话
    protected abstract getInitUserText(data: PostMessageRequestData): MRet;

    // [调用硬件] 开始监听读取身份证信息, 入参:无; 当读取到身份证后, 会自动向web端推送类型为 PostMessageResponseDataType.opkIdCardOnReceived 的消息;
    protected abstract startListenIdCard(data: PostMessageRequestData): MRet<IdCardResult>;

    // [调用硬件] 停止监听读取身份证信息, 入参:无;
    protected abstract stopListenIdCard(data: PostMessageRequestData): MRet;

    // 机器人头部控制, 组件描述： 用于控制头部左右转动、上下点头，只执行一次。参考 https://doc.orionstar.com/blog/knowledge-base/%e5%a4%b4%e9%83%a8%e6%8e%a7%e5%88%b6/#undefined
    protected abstract doHeadTurn(data: PostMessageRequestData<BHeadTurnParam>): MRet;

    // 机器人声源定位 ; 参考 https://doc.orionstar.com/blog/knowledge-base/%e5%bc%95%e9%a2%86%e8%bf%bd%e8%b8%aa/#undefined
    protected abstract doSoundLocalization(data: PostMessageRequestData<BSoundLocalizationParam>): MRet;

    // [人脸自动追踪] StandardFaceTrackComponent 组件; 组件描述： 脸自动追踪，可根据识别结果自动追踪距离更近且人脸角度更小的人。 参考 https://doc.orionstar.com/blog/knowledge-base/%e5%bc%95%e9%a2%86%e8%bf%bd%e8%b8%aa/#undefined
    protected abstract doStandardFaceTrack(data: PostMessageRequestData<BStandardFaceTrackParam>): MRet;

    // 停止 [人脸自动追踪] StandardFaceTrackComponent 组件; 入参: 无; 返回值: 无;
    protected abstract stopStandardFaceTrack(data: PostMessageRequestData): MRet;

    // 唤醒及预唤醒检测; 参考 https://doc.orionstar.com/blog/knowledge-base/%e4%ba%ba%e8%84%b8%e8%af%86%e5%88%ab-2/#undefined
    protected abstract wakeupAndPreWakeupStartCheck(data: PostMessageRequestData<BWakeupAndPreWakeupStartCheckParam>): MRet;

    // [停止]唤醒及预唤醒检测; 入参:无;
    protected abstract wakeupAndPreWakeupStopCheck(data: PostMessageRequestData): MRet;

    // 人脸注册; 入参 data.params = { personName , personAppearTimeout , recognizeTimeOut }
    protected abstract registerFace(data: PostMessageRequestData<BRegisterParam>): MRet;

    // 重启应用, 参考 https://doc.orionstar.com/blog/knowledge-base/%E5%BA%94%E7%94%A8%E7%AE%A1%E7%90%86/#%E9%87%8D%E5%90%AF%E5%BA%94%E7%94%A8
    protected abstract restartApp(data: PostMessageRequestData): MRet;

    // 获取APP信息/设备信息 , 参考 https://doc.orionstar.com/blog/knowledge-base/%e5%ba%94%e7%94%a8%e7%ae%a1%e7%90%86/
    protected abstract getAppAndDeviceInfo(data: PostMessageRequestData): MRet;

    // 发送心跳, 无参
    protected abstract heartbeat(data: PostMessageRequestData): MRet;

    // test
    protected abstract test(data: PostMessageRequestData): MRet;
}

export class BridgeHandler extends Methods {
    private viewModel: MainViewModel;
    private isIdCardServiceRunning: boolean;
    private q: Queue;

    // 将 abstract class Methods 内的所有方法名写到此处, 以便网页端查询自己想要调用的方法是否支持; 注意: 数组中的方法名需要在本class内真实定义, 且返回值类型为 MRet
    private methodList: string[] = [
        'canIUse', 'closeWeb', 'openOpk', 'setRecognizable', 'setRecognizeMode',
        'playText', 'stopTTS', 'getTtsPlayStatus',
        'setRecognitionShow', 'getRecognitionShow', 'takePicture', 'takeDoc',
        'switchMaskVisible', 'switchEmojiPlayerShow', 'getInitUserText',
        'startListenIdCard', 'stopListenIdCard',
        'doHeadTurn', 'doSoundLocalization', 'doStandardFaceTrack', 'stopStandardFaceTrack', 'wakeupAndPreWakeupStartCheck', 'wakeupAndPreWakeupStopCheck',
        'registerFace',
        'restartApp', 'getAppAndDeviceInfo',
        'heartbeat', 'test'
    ];

    public constructor(viewModel: MainViewModel) {
        super();
        this.viewModel = viewModel;
        this.isIdCardServiceRunning = false;
        this.q = new Queue();
        l.log('init:methodList:', this.methodList);
    }

    public handle(data: PostMessageRequestData) {
        l.log('handle', data);
        let ret: MRet;
        if (this.methodList.includes(data.method)) {
            const method: any = (this as any)[data.method];
            ret = method.call(this, data);
        } else {
            ret = Promise.resolve({ errMsg: `尚不支持${data.method}` });
        }
        ret.then(res => {
            let resp: Ret = res ? {
                data: res.data != null ? res.data : null,
                errMsg: res.errMsg != null ? res.errMsg : ''
            } : { data: null, errMsg: '' };
            this.responseWeb(resp, data);
        }).catch((e: any) => {
            let errMsg: string = typeof e === 'string' && e ? e : (e?.message || e?.msg || `${data.method}调用失败`);
            this.responseWeb({ data: null, errMsg: errMsg }, data);
        });
    }

    protected async canIUse(data: PostMessageRequestData<{ method: string }>) {
        const m: string = data.params?.method || '';
        const flag = this.methodList.includes(m);
        return { data: flag };
    }

    protected async closeWeb(data: PostMessageRequestData<{ showEmoji?: boolean }>) {
        const showEmoji = data.params?.showEmoji;
        if (showEmoji) {
            this.viewModel.goWakeUp();
        } else {
            this.viewModel.exit();
        }
    }

    protected async openOpk(data: PostMessageRequestData<{ appKey: string; result?: Record<any, any> }>) {
        const appKey = data.params?.appKey;
        if (appKey) {
            this.viewModel.goAnyOpk(appKey, data.params?.result);
        }
    }

    protected async setRecognizable(data: PostMessageRequestData<{ enable: boolean }>) {
        speechApi.setRecognizable(!!(data.params?.enable));
    }

    protected async setRecognizeMode(data: PostMessageRequestData<{ isContinue: boolean }>) {
        speechApi.setRecognizeMode(!!(data.params?.isContinue));
    }

    protected async playText(data: PostMessageRequestData<{ text: string; append?: boolean }>) {
        const { text, append } = data.params || {};
        if (!append) {
            this.q.clear();
        }
        l.log('playText:', text);
        return this.q.push(async () => {
            await _playText(text);
        });
    }

    protected async stopTTS(data: PostMessageRequestData) {
        this.q.clear();
        speechApi.stopTTS();
    }

    protected async getTtsPlayStatus(data: PostMessageRequestData) {
        const d = await speechApi.getTtsPlayStatus();
        l.log('getTtsPlayStatus', d);
        return { data: d };
    }

    protected async setRecognitionShow(data: PostMessageRequestData<{ show: boolean }>) {
        const show = !!(data.params?.show);
        const r = (global as any).recognition;
        if (r) {
            r.setShow(show);
        }
    }

    protected async getRecognitionShow(data: PostMessageRequestData) {
        const r = (global as any).recognition;
        let ret: boolean | null = null;
        if (r && r.isShow) {
            ret = r.isShow();
        }
        return { data: ret };
    }

    protected async takePicture(data: PostMessageRequestData): MRet<null | undefined | {
        originalImage: string;
        compressedImage: string;
    }> {
        const old = this.viewModel.getTakePhotoResultCallback();
        if (old) { // 一般情况下, 不会走到这里
            try {
                old.call(null, null);
            } catch (e) {
                l.log('尝试释放旧的 takePhotoResultCallback 时发生异常错误', e);
            }
        }
        return new Promise(resolve => {
            this.viewModel.openCamera();
            this.viewModel.setTakePhotoResultCallback((d) => {
                if (d) {
                    // 例: "originalImageFile":"/storage/emulated/0/robot/cache/photo821/photo_20241128_152210_573.jpg","compressedFile":"/storage/emulated/0/robot/cache/photo821/photo_20241128_152210_567.jpg"
                    const { compressedFile, originalImageFile } = d;
                    Promise.all([
                        readFileAndConvertToBase64(compressedFile, true),
                        readFileAndConvertToBase64(originalImageFile, true)
                    ]).then(([c, o]) => {
                        if (c && o) {
                            resolve({ data: { compressedImage: c, originalImage: o } });
                        } else {
                            resolve();
                        }
                    });
                } else {
                    resolve();
                }
            });
        });
    }

    protected async takeDoc(data: PostMessageRequestData<{
        limit?: number;
        mode: string | null;
    }>): MRet<null | undefined | { images: string[] }> {
        return Promise.reject('硬件暂不支持');
        // const limit = data.params?.limit || 10;
        // const mode = data.params?.mode;
        // const old = this.viewModel.getTakeDocResultCallback();
        // if (old) { // 一般情况下, 不会走到这里
        //     try {
        //         old.call(null, null);
        //     } catch (e) {
        //         l.log('尝试释放旧的 takeDocResultCallback 时发生异常错误', e);
        //     }
        // }
        // const lastTime = this.viewModel.getDocCameraLastDestroyTime();
        // if (lastTime && new Date().getTime() - lastTime < 3000) {
        //     showToast(`请等待硬件响应, 勿频繁调用`);
        //     return null;
        // }
        // return new Promise(resolve => {
        //     this.viewModel.setTakeDocResultCallback((d) => {
        //         if (d) {
        //             const { files } = d;
        //             Promise.all(files.map(file => readFileAndConvertToBase64(file, true))).then((imgs) => {
        //                 if (imgs) {
        //                     resolve({ data: { images: imgs as string[] } });
        //                 } else {
        //                     resolve();
        //                 }
        //             });
        //         } else {
        //             resolve();
        //         }
        //     });
        //     this.viewModel.setDocCameraLimit(limit);
        //     this.viewModel.setDocCameraMode(mode);
        //     this.viewModel.openDocCamera();
        // });
    }

    protected async switchMaskVisible(data: PostMessageRequestData<{ visible: boolean }>) {
        const visible = !!(data.params?.visible);
        visible ? this.viewModel.openMask() : this.viewModel.closeMask();
        if (!visible) {
            l.log(`通过bridge调用关闭mask,距离启动耗时: ${new Date().getTime() - this.viewModel.getInitDateTime()} ms`);
        }
    }

    protected async switchEmojiPlayerShow(data: PostMessageRequestData<{
        show: boolean;
        playerResType?: EMOJI_TYPE;
        emojiPlayContents?: EmojiPlayContent[];
        idleEmojiPlayContents?: EmojiPlayContent[];
    }>) {
        const show = !!(data.params?.show);
        if (show) {
            data.params?.playerResType && emojiPlayerModel.setplayerResType(data.params.playerResType);
            data.params?.emojiPlayContents && emojiPlayerModel.setEmojiPlayContents(data.params.emojiPlayContents);
            data.params?.idleEmojiPlayContents && emojiPlayerModel.setIdleEmojiPlayContents(data.params.idleEmojiPlayContents);
        }
        emojiPlayerModel.setShow(show);
    }

    protected async getInitUserText(data: PostMessageRequestData) {
        const initUserText = this.viewModel.getInitUserText();
        return { data: initUserText };
    }

    protected async startListenIdCard(data: PostMessageRequestData) {
        l.log('开始执行 startListenIdCard');
        if (this.isIdCardServiceRunning) {
            l.log('startListenIdCard:正在执行,请勿重复执行');
            return Promise.reject('请勿重复执行');
        }
        let timeoutId: any;
        const clear = () => {
            if (timeoutId) {
                clearTimeout(timeoutId);
                timeoutId = null;
            }
        };
        const res = await new Promise<IdCardResult>((resolve, reject) => {
            this.isIdCardServiceRunning = true;
            timeoutId = setTimeout(() => {
                reject('识别超时');
                l.log('识别超时');
                try {
                    idm.stopListenIdCard();
                } catch (e) {
                    l.log('stopListenIdCard error', e);
                }
                this.isIdCardServiceRunning = false;
            }, 60000);
            idm.startListenIdCard((res: string) => {
                l.log('listenIdCard result', res);
                clear();
                if (res) {
                    const { code, data, message } = parseJsonObj(res);
                    if (code === 200 && data) {
                        resolve(data);
                    } else {
                        reject(message || '');
                    }
                } else {
                    reject('');
                }
                this.isIdCardServiceRunning = false;
            });
        });
        return { data: res };
    }

    protected async stopListenIdCard(data: PostMessageRequestData) {
        l.log('开始执行 stopListenIdCard');
        this.isIdCardServiceRunning = false;
        try {
            await idm.stopListenIdCard();
        } catch (e) {
            l.log('stopListenIdCard error', e);
        }
        l.log('stopListenIdCard 结束');
    }

    protected async doHeadTurn(data: PostMessageRequestData<BHeadTurnParam>) {
        const p = data.params;
        if (p) {
            this.viewModel.setHeadTurnParam(new HeadTurnParam(p.horizontalMode, p.horizontalAngle, p.horizontalMaxSpeed, p.verticalMode, p.verticalAngle, p.verticalMaxSpeed));
            this.viewModel.setRenderHeadTurnComponent(true);
        }
    }

    protected async doSoundLocalization(data: PostMessageRequestData<BSoundLocalizationParam>) {
        const p = data.params;
        if (p) {
            this.viewModel.setSoundLocalizationParam(new SoundLocalizationParam(p.angle, p.isNeedMoveBody, p.isNeedMoveHead));
            this.viewModel.setRenderSoundLocalizationComponent(true);
        }
    }

    protected async doStandardFaceTrack(data: PostMessageRequestData<BStandardFaceTrackParam>) {
        const p = data.params;
        if (p) {
            this.viewModel.setStandardFaceTrackParam(new StandardFaceTrackParam(p.personId, p.maxDistance, p.maxFaceAngleX,
                p.isNeedInCompleteFace, p.disappearTimeout, p.isMultiPersonNotTrack, p.multiPersonNotTrackDistance, p.isAllowMoveBody));
            this.viewModel.setRenderStandardFaceTrackComponent(true);
        }
    }

    protected async stopStandardFaceTrack(data: PostMessageRequestData) {
        this.viewModel.setRenderStandardFaceTrackComponent(false);
    }

    protected async wakeupAndPreWakeupStartCheck(data: PostMessageRequestData<BWakeupAndPreWakeupStartCheckParam>) {
        const p = data.params;
        if (p) {
            this.viewModel.setWakeupAndPreWakeupStartCheckParam(new WakeupAndPreWakeupStartCheckParam(
                p.isNeedPreWakeup, p.maxDistance, p.wakeupFaceDistance,
                p.wakeupFaceAngleX, p.isNeedInCompleteFace, p.incompleteFaceCacheTimeout,
                p.isPreWakeupNeedBody, p.preWakeupIntervalTime, p.recognizeTimeout));
            this.viewModel.setRenderWakeupAndPreWakeupStartCheckComponent(true);
        }
    }

    protected async wakeupAndPreWakeupStopCheck(data: PostMessageRequestData) {
        this.viewModel.setRenderWakeupAndPreWakeupStartCheckComponent(false);
    }

    protected async registerFace(data: PostMessageRequestData<BRegisterParam>) {
        const p = data.params;
        if (p && p.personName) {
            this.viewModel.setFaceRegisterParam(new RegisterParam(p.personName, undefined, p.personAppearTimeout, p.recognizeTimeOut));
            this.viewModel.setRenderFaceRegisterComponent(true);
        }
    }

    protected async restartApp(data: PostMessageRequestData) {
        AppManager.restartApp();
    }

    protected async getAppAndDeviceInfo(data: PostMessageRequestData) {
        const ret: any = {
            appConfig: AppManager.getAppConfig(),
            appId: AppManager.getAppId(),
            appJson: parseJsonObj(AppManager.getAppJson()),
            appIcon: AppManager.getAppIcon(),
            opkExtraPath: AppManager.getOpkExtraPath(),
            opkPath: AppManager.getOpkPath(),
            robotVersion: SystemInfo.getRobotVersion(),
            versionByROM: SystemInfo.getVersionByROM(),
            deviceSn: SystemInfo.getDeviceSn(),
            window: { ...Dimensions.get('window') },
            screen: { ...Dimensions.get('screen') }
        };
        /* ret的值示例如下:
        {
              "appConfig": "",
              "appId": "82267ed39a6233fe8db0a39605c7ef02",
              "appJson": {
                "appName": "gov-ai-opk",
                "appid": "82267ed39a6233fe8db0a39605c7ef02",
                "bizMd5": "0bce77f23f28806a8372e917063359a4",
                "coreTarget": "2.3",
                "installTime": 1743578459605,
                "isSystem": false,
                "opkLoad": "v3",
                "path": "/sdcard/robot/rndata/82267ed39a6233fe8db0a39605c7ef02",
                "platformMd5": "c620d462297cd5609145bde8d996e0b2",
                "supportModel": "common",
                "type": "plugin",
                "versionCode": 0,
                "versionName": "1.0.0"
              },
              "appIcon": "/sdcard/robot/rndata/82267ed39a6233fe8db0a39605c7ef02/launcherIcon.png",
              "opkExtraPath": "/sdcard/robot/rndata/82267ed39a6233fe8db0a39605c7ef02/extra",
              "opkPath": "/sdcard/robot/rndata/82267ed39a6233fe8db0a39605c7ef02/biz.android.bundle",
              "robotVersion": "V10.3.2024122518.NVABUC",
              "versionByROM": "v10.3",
              "deviceSn": "M03SCN1A1402413549FE",
              "window": {
                "width": 500.57142857142856,
                "height": 308.57142857142856,
                "scale": 3.5,
                "fontScale": 1
              },
              "screen": {
                "width": 548.5714285714286,
                "height": 308.57142857142856,
                "scale": 3.5,
                "fontScale": 1
              }
            }
         */
        l.log('getAppAndDeviceInfo', ret);
        return { data: ret };
    }

    protected async heartbeat(data: PostMessageRequestData) {
        const ts = new Date().getTime();
        this.viewModel.setHeartbeat(ts);
        return { data: ts };
    }

    protected async test(data: PostMessageRequestData) {
        return { data: 'hello' };
    }

    /**
     * 将调用结果响应给web端
     * @param ret 想要响应给web端的数据
     * @param req 最初web端调用原生时的data
     * @param type 默认值: PostMessageResponseDataType.opkBridgeCallback
     */
    private responseWeb(ret: Ret, req?: PostMessageRequestData, type?: PostMessageResponseDataType) {
        const data: PostMessageResponseData = {
            requestData: req,
            ...ret,
            type: type ? type : PostMessageResponseDataType.opkBridgeCallback
        };
        // 正式打包时切勿开放此log, 以免 data 内容过大产生巨量日志数据;
        // l.log('responseWeb:', data);
        this.viewModel.webViewRef.current?.postMessage(JSON.stringify(data));
    }
}
