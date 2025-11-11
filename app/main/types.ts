import { HeadTurnMode } from 'orionos-eve-core';

export interface PostMessageRequestData<T = any> {
    method: string;
    params?: T;
    // 用于回调给网页结果
    callbackId: string | number;
}

export enum PostMessageResponseDataType {
    /**
     * opk webview bridge 回调消息
     */
    opkBridgeCallback = 'opk-bridge-callback',

    /**
     * heartbeat 心跳消息
     */
    opkBridgeHeartbeat = 'opk-bridge-heartbeat',

    /**
     * 当前设备的实时语音转文字产生的消息
     */
    opkVoiceOnListen = 'opk-voice-on-listen',

    /**
     * 当前设备开始监听到有人说话的消息(即:语音识别开始消息)
     */
    opkVoiceOnStart = 'opk-voice-on-start',

    /**
     * 机器人头部控制 (  HeadTurnComponent ) 组件 onFinish 回调
     */
    opkOnFinishHeadTurn = 'opk-on-finish-head-turn',

    /**
     * 机器人声源定位 (  SoundLocalizationComponent ) 组件 onFinish 回调
     */
    opkOnFinishSoundLocalization = 'opk-on-finish-sound-localization',

    /**
     * [人脸自动追踪] StandardFaceTrackComponent 组件 onStatusUpdate 回调
     */
    opkOnStatusUpdateStandardFaceTrack = 'opk-on-status-update-standard-face-track',

    /**
     * [人脸自动追踪] StandardFaceTrackComponent 组件 onFinish 回调
     */
    opkOnFinishStandardFaceTrack = 'opk-on-finish-standard-face-track',

    /**
     * 唤醒及预唤醒检测 ( WakeupAndPreWakeupStartCheckComponent ) 组件 onStatusUpdate 回调
     */
    opkOnStatusUpdateWakeupAndPreWakeup = 'opk-on-status-update-wakeup-and-pre-wakeup',

    /**
     * 唤醒及预唤醒检测 ( WakeupAndPreWakeupStartCheckComponent ) 组件 onFinish 回调
     */
    opkOnFinishWakeupAndPreWakeup = 'opk-on-finish-wakeup-and-pre-wakeup',

    /**
     * 人脸注册 ( RegisterComponent ) 组件 onFinish 回调
     */
    opkOnFinishRegisterFace = 'opk-on-finish-register-face',
}

export interface PostMessageResponseData<T = any> {
    // 本条数据类型, 用于断定消息类型;
    type: PostMessageResponseDataType;
    // 响应数据
    data?: T;
    // 如果有值, 则代表调用失败; 没值代表成功;
    errMsg?: string;
    // 最初网页端调用原生时所传的Data
    requestData?: PostMessageRequestData;
}

export type TakePhotoResult = {
    state: string;
    originalImageFile: string;
    compressedFile: string;
} | null | undefined;

export type TakePhotoResultCallback = null | undefined | ((result: TakePhotoResult) => void)

export type TakeDocResult = {
    files: string[];
} | null | undefined;

export type TakeDocResultCallback = null | undefined | ((result: TakeDocResult) => void)

/**
 * 身份证识别返回结果, 其中 _IDCard 是身份证号, 当其值非空时代表识别成功;
 * 以 m_ 开头的属性, 目前没值, 原因未知, 用途未知;
 * _StartDate 和 _EndDate 是身份证有效期区间, 格式为: YYYY.MM.DD ,分隔符是点;
 */
export interface IdCardResult {
    // 姓名
    _PeopleName: string;
    // 性别, 男  或  女
    _Sex: string;
    // 民族, 例如: 汉 , (没有族字)
    _People: string;
    // 是生日 , 格式为 YYYY-MM-DD
    _BirthDay: string;
    // 详细地址 , 其值示例 '河南省...xxx...xx组xx号'
    _Addr: string;
    // 身份证号
    _IDCard: string;
    // 发证公安局名称
    _Department: string;
    // 身份证有效期起始
    _StartDate: string;
    // 身份证有效期截止
    _EndDate: string;
    // 目前其值为空,  原因未知, 用途未知;
    _UID: string;
    // base64字符串, 以 iVBO... 开头, 需要自己补全 data:image/png;base64,iVBO.......
    _Picture: string;
    m_certType: string;
    m_strNationCode: string;
    m_strChineseName: string;
    m_strCertVer: string;
    m_issuesNum: string;
    m_PassCheckID: string;
    m_OldIDCardNumber: string;
    m_StandbyEName: string;
}

// 机器人头部控制参数; 参考 https://doc.orionstar.com/blog/knowledge-base/%e5%a4%b4%e9%83%a8%e6%8e%a7%e5%88%b6/#undefined
export interface BHeadTurnParam {
    // horizontalMode：头部左右转动模式，’absolute’ 为绝对角度， ‘relative’ 为相对角度，默认为相对角度
    horizontalMode: HeadTurnMode;
    // horizontalAngle：左右转动角度，参数取值范围：-80～80（豹小秘）
    horizontalAngle: number;
    // horizontalMaxSpeed：左右转动速度，默认30度/秒 （目前不支持）
    horizontalMaxSpeed: number;
    // verticalMode：头部上下转动模式，’absolute’ 为绝对角度； ‘relative’ 为相对角度，默认为相对角度
    verticalMode: HeadTurnMode;
    // verticalAngle：上下转动角度，参数取值范围：50～95（mini50:抬头顶部；95:低头底部）/ 50～83（豹小秘50:抬头顶部；83:低头底部）
    verticalAngle: number;
    // verticalMaxSpeed：上下转动速度，默认30度/秒（目前不支持）
    verticalMaxSpeed: number;
}

// 机器人声源定位参数 ; 参考 https://doc.orionstar.com/blog/knowledge-base/%e5%bc%95%e9%a2%86%e8%bf%bd%e8%b8%aa/#undefined
export interface BSoundLocalizationParam {
    // angle：唤醒角度（唤醒指令参数里会带有角度）
    angle: number;
    // isNeedMoveBody：是否转动身体
    isNeedMoveBody: boolean;
    // isNeedMoveHead：是否转动头部
    isNeedMoveHead: boolean;
}

// [人脸自动追踪] StandardFaceTrackComponent 组件; 组件描述： 脸自动追踪，可根据识别结果自动追踪距离更近且人脸角度更小的人。 参考 https://doc.orionstar.com/blog/knowledge-base/%e5%bc%95%e9%a2%86%e8%bf%bd%e8%b8%aa/#undefined
export interface BStandardFaceTrackParam {
    // 首次追踪对象，可不填写，不填的话自动检测合适人脸进行追踪
    personId?: number;
    // 人脸识别的最大距离，超过该距离的人脸数据自动忽略，默认3米
    maxDistance?: number;
    // 识别最大人脸角度，默认60度
    maxFaceAngleX?: number;
    // 是否包含不完整人脸检测，默认false
    isNeedInCompleteFace?: boolean;
    // 人脸丢失超时时间，超过该时间持续未检测到人脸数据，组件自动退出, 默认: 7000
    disappearTimeout?: number;
    // 在检测到多个人脸数据时，是否进行追踪，默认:false
    isMultiPersonNotTrack?: boolean;
    // 多人检测距离，默认2米
    multiPersonNotTrackDistance?: number;
    // 机器人是否允许转动身体, 默认:true
    isAllowMoveBody?: boolean;
}

// 唤醒及预唤醒检测参数, 详见 https://doc.orionstar.com/blog/knowledge-base/%e4%ba%ba%e8%84%b8%e8%af%86%e5%88%ab-2/#undefined
export interface BWakeupAndPreWakeupStartCheckParam {
    //是否需要预唤醒，如果设置为false，不会有预唤醒状态回调，默认为true
    isNeedPreWakeup?: boolean;
    //人脸识别的最大距离[单位:米]，超过该距离的人脸数据自动忽略，默认3米
    maxDistance?: number;
    //唤醒的最大距离[单位:米]，人距离超过该距离不会触发唤醒回调，默认1.3米
    wakeupFaceDistance?: number;
    //唤醒的最大角度[单位:度]，人脸角度大于该值，不会触发唤醒回调，默认45度
    wakeupFaceAngleX?: number;
    //是否包含不完成人脸检测，默认true
    isNeedInCompleteFace?: boolean;
    //不完成人脸检测缓存时间[单位:毫秒]，默认3000毫秒
    incompleteFaceCacheTimeout?: number;
    //检测到人体时是否触发预唤醒回调，默认true
    isPreWakeupNeedBody?: boolean;
    //两次预唤醒之间的间隔时间[单位:毫秒]，低于该值不会再次触发预唤醒，默认20000毫秒
    preWakeupIntervalTime?: number;
    //人脸识别超时时间[单位:毫秒]，默认2000毫秒
    recognizeTimeout?: number;
}

// 人脸注册 所需的参数, 详见 https://doc.orionstar.com/blog/knowledge-base/%e4%ba%ba%e8%84%b8%e8%af%86%e5%88%ab-2/#undefined
export interface BRegisterParam {
    //注册人姓名，必填项
    personName: string;
    // 人脸检测超时时间，持续未检测到人脸，失败退出，默认2000毫秒
    personAppearTimeout?: number;
    // 识别超时时间，持续未能获取人脸照片，失败退出，默认800毫秒
    recognizeTimeOut?: number;
}
