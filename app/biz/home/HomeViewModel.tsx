/*
 * Copyright (C) 2017 OrionStar Technology Project
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import React from 'react';
import { Text, ToastAndroid, View } from 'react-native';
import { IReactionDisposer, reaction } from 'mobx';
import { observable } from 'mobx';
import {
    BaseViewModel,
    CommandListener,
    ComponentEvent,
    ComponentStatusConst,
    DataCenterUtils,
    EMOJI_TYPE,
    LocationEstimateUtil,
    RobotApi,
    SoundLocalizationParam,
    UpdateData,
    speechApi,
    StandardFaceTrackParam,
    TextListener,
    TriggerType,
    UpdateDataListener,
    Broadcast,
    FaceOffset,
    ComponentResultConst,
    triggerManager, RobotSettingApi
} from 'orionos-eve-core';
// import {FaceOffset} from "orionos-eve-core/index";
import { HomeEvent } from './HomeEvent';
import { HomeModel, homeStore } from '../../model/HomeModel';
import { homeRideModel } from '../../model/HomeRideModel';
import { SilenceManager } from '../../model/SilenceManager';
import { WakeUpEvent } from '../wakeup/WakeUpEvent';
import { RegisterUtils } from '../../utils/RegisterUtils';
// import { OpenAppAndWebUtils } from '../../biz/utils/OpenAppAndWebUtils';
import { RobotUtils } from '../../base/config/RobotUtils';
import { PersonDuration, ReportUtils } from '../../utils/ReportUtils';
import { PreWakeUpEvent } from '../prewakeup/PreWakeUpEvent';
import { RobotInfo } from '../../base/config/RobotInfo';
import { FeatureConfig } from '../../base/config/FeatureConfig';
import I18n from '../../source/res/I18n';
import { RecommendView } from '../../view/RecommendView';
import { MaskDetectionToast } from './MaskDetectionToast';
import { ModeManager } from '../../mode/ModeManager';
import { TriggerChannel } from '../../base/constant/TriggerChannel';

const TAG = 'HomeViewModel';

export class HomeViewModel extends BaseViewModel implements UpdateDataListener {
    private readonly TAG = 'HomeViewModel';
    private quitTimeout: any;
    private person: any;
    public touched: boolean = false;
    private faceTrack: boolean = false;
    private commandValue: any;
    private wakeupType: number = -1;
    private eventId: number = -1;
    private eventData: any = null;
    @observable private avoidWakeUp: boolean = false;
    @observable private resetPersonDisappear: boolean = false;
    private avoidTimer: any;
    @observable private soundLocalizationParam?: SoundLocalizationParam;
    @observable private standardFaceTrackParam?: StandardFaceTrackParam;
    private stopResTimeOut: any;
    private showNameTimeout?: number;
    private personName?: string;
    private isStoped: boolean = false;
    private textListener?: TextListener;
    private commandListener?: CommandListener;
    private isVip: boolean = false;
    public skillViewShowed: boolean = false;
    public recommendView: RecommendView | undefined | null;
    private startRepositionTextListener: TextListener | undefined;
    private defaultWelcomeTts?: string;
    private mChatViewDisposer: IReactionDisposer;
    private isInFaceWhiteList: boolean = false;//true 则表明该企业签署人脸隐私协议、服务端已开通
    public constructor() {
        super('home');
        this._initDataConfig();

        if (global.globalChat && global.globalChat.setShow) {
            global.globalChat.setShow(true);
        }

        let defWelcomListener = new CommandListener();
        defWelcomListener.addListener(CommandListener.EVENT_RESULT, (message: any): void => {
            console.log(TAG, 'get default welcome tts, message:' + JSON.stringify(message));
            if (message &&
                message.result === 1 &&
                message.message) {
                let data = JSON.parse(message.message);
                if (data.data &&
                    data.data.actions &&
                    data.data.actions.length > 0 &&
                    data.data.actions[0].action === 'play_tts' &&
                    data.data.actions[0].tts &&
                    data.data.actions[0].tts.value &&
                    data.data.actions[0].tts.value.length > 0) {
                    this.defaultWelcomeTts = data.data.actions[0].tts.value;
                }
            }
            defWelcomListener.removeListener();
        });
        RobotApi.getDefWelcomeTTS(defWelcomListener.getId());

        this.mChatViewDisposer = reaction(
            () => {
                return global.globalChat.isFloatChatViewClosed();
            },
            (isClosed: boolean) => {
                global.recognition.setGuideShow(isClosed);
            });
        RobotSettingApi.getRobotString('company_in_face_white_list')
            .then((value) => {
                console.log(TAG, 'company_in_face_white_list:' + value);
                this.isInFaceWhiteList = value === '1';
                global.isInFaceWhiteList = this.isInFaceWhiteList;
            })
            .catch((error) => {
                console.log(TAG, '31: robotName4:' + error);
            });
    }

    public _initHomeStartType = (wakeupType: number, eventId: number, eventData: any): void => {
        this.wakeupType = wakeupType;
        this.eventId = eventId;
        this.eventData = eventData;
    };

    private _initDataConfig(): void {
        DataCenterUtils.getInstance()
            .getModuleObject('module_skill_home')
            .then(
                (data: any): void => {
                    console.log('HomeViewModel' + 'get data from memory');
                    this._initLoadSkillConfig(data);
                },
                (error: any): void => {
                    console.log(error);
                }
            );
    }

    public updateData(data: UpdateData): void {
        console.log('HomeViewModel', 'UpdateDataListener:updateData123:');
        if (data && data.moduleCode === 'module_skill_home') {
            DataCenterUtils.getInstance().getModuleObject(data.moduleCode).then((moduleobject) => {
                this._initLoadSkillConfig(moduleobject);
                // ReportUtils.reportTextPage();
            });
        } else if (data && data.moduleCode === 'module_ride') {
            DataCenterUtils.getInstance().getModuleObject(data.moduleCode).then((moduleobject) => {
                this._initLoadHomeRideConfig(moduleobject);
                SilenceManager.getInstance().initData();
            });
        } else {

        }
    }

    public getKey = (): string => {
        return 'module_skill_home_key';
    };

    private _initLoadHomeRideConfig(homeRide: any): void {
        console.log('HomeViewModel', '_initLoadHomeRideConfig:' + JSON.stringify(homeRide));
        if (homeRide) {
            try {
                homeRideModel.setRecommendMode(homeRide.getRecommendMode());
                homeRideModel.setSilenceTime(homeRide.getSilenceTime());
                homeRideModel.setRideStrList(homeRide.getRideStrList());
                SilenceManager.getInstance().initData();
                console.log('HomeViewModel:ride:' + homeRideModel.getRideStrList());
            } catch (e) {

            }
        }
    }

    //"templateInfo":{"templateCode":"Card","titleBarType":"text","background":"/storage/emulated/0/moduledata/module_skill_home/module_public/home2.png","titleBarContent":"请前往后台配置专属首页"},
    private _initLoadSkillConfig(skillModule: any): void {
        console.log('HomeViewModel', '_initLoadSkillConfig:' + JSON.stringify(skillModule));
        if (skillModule) {
            if (skillModule.getTemplateInfo()) {
                console.log('HomeViewModel', 'templateInfo:' + JSON.stringify(skillModule.getTemplateInfo()));
                homeStore.setTemplateInfo(skillModule.getTemplateInfo());
                if (skillModule.getTemplateInfo().templateCode === 'Standard') {
                    global.globalChat && global.globalChat.updateShowEmojiBlurEffectStatus(true);
                } else {
                    global.globalChat && global.globalChat.updateShowEmojiBlurEffectStatus(false);
                }
            }
            let queries = skillModule.getQueries();
            console.log('HomeViewModel', 'queries:' + JSON.stringify(queries));
            if (global.recognition) {
                global.recognition.setQueries(queries);
                global.recognition.setGuideArrayForName('mainPage');
            }
            if (queries && Array.isArray(queries) && queries.length > 0) {
                for (let item of queries) {
                    if ('standardMain' === item.name) {
                        homeStore.setQueryArray(item.query);
                        break;
                    }
                }
            }
            let skills = skillModule.getSkills();
            console.log('HomeViewModel', 'skills:' + JSON.stringify(skills));
            if (skills && Array.isArray(skills) && queries.length > 0) {
                let skillArray = [];
                for (let skillItem of skills) {
                    if (true === skillItem.display) {
                        skillArray.push(skillItem);
                    }
                }
                homeStore.setSkillArray(skillArray);
            }
        }
    }

    public onStart = (): void => {
        console.log(TAG, 'onStart ' + this.wakeupType + ' eventID:' + this.eventId);
        if (global.globalChat && global.globalChat.setShow) {
            global.globalChat.setShow(true);
        }
        if (global.recognition) {
            global.recognition.setGlobalRobotViewShow(true);
            if (global.recognition.setShowExplainView) {
                if (FeatureConfig.isDemoModeEnable()) {
                    global.recognition.setShowExplainView(true);
                } else {
                    global.recognition.setShowExplainView(false);
                }
            }
        }
        global.rootView && global.rootView.setView(this.getToastView());
        this.isStoped = false;
        DataCenterUtils.getInstance().registerListener(this);
        switch (this.wakeupType) {
            case TriggerType.ui:
                this.startClickWakeup();
                break;
            case TriggerType.api:
                switch (this.eventId) {
                    case WakeUpEvent.findPerson:
                    case PreWakeUpEvent.findPerson:
                        homeStore.setRecognizeRetry(true);
                        this.startFindPersonWakeup(this.eventData);
                        break;
                    case WakeUpEvent.recognizePerson:
                    case PreWakeUpEvent.recognizePerson:
                        this.startFindPersonWakeup(this.eventData);
                        break;
                    default:
                        this.startShowHomeSkillView();
                        break;
                }
                break;
            default:
                this.startShowHomeSkillView();
                break;
        }

        if(FeatureConfig.isStaticModeEnable()){
            //静止模式，启动人脸丢失组件
            console.log(TAG,'staticMode enable start PersonDisappear compoent');
            this.setResetPersonDisappear(true);
        }

    };

    private getToastView = (showRecommendView: boolean): React.ReactChild => {
        return (
            <>
                <RecommendView
                    ref={(ref): void => {
                        this.recommendView = ref;
                    }}
                    onCancel={(needStartSilence: boolean): void => {
                        if (needStartSilence) {
                            SilenceManager.getInstance().startRun(this);
                        }
                    }}
                    onConfirm={(): void => {
                        speechApi.stopTTS();
                        this.emojiPlayerStore.setShow(false);
                        speechApi.queryByText(homeStore.getRecommend().actionCmd);
                    }}/>
                <MaskDetectionToast/>
            </>
        );
    };

    public onStop = (): void => {
        console.log(TAG, 'HomeViewModel onStop');

        this.emojiPlayerStore.setplayerResType(undefined);
        this.emojiPlayerStore.setContentView(null);
        this.emojiPlayerStore.setShow(false);

        this.skillViewShowed = false;
        speechApi.setRecognizeMode(false);
        homeStore.setShowMaskView(false);
        homeStore.setPlayMaskTts(false);
        homeStore.setGreeting(false);
        homeStore.setNeedMaskView(false);
        homeStore.hideRecommendView();
        homeStore.hideWakeKnowPeopleToast();
        homeStore.setRecognizeRetry(false);
        this.isStoped = true;
        global.globalChat && global.globalChat.updateShowEmojiBlurEffectStatus(false);
        DataCenterUtils.getInstance().unRegisterListener(this);
        speechApi.stopTTS();
        SilenceManager.getInstance().stopRun();
        this.emojiPlayerStore.setplayerResType(undefined);
        this.emojiPlayerStore.setContentView(null);
        global.recognition && global.recognition.setShow(false);
        global.recognition && global.recognition.setGuideShow(false);
        this.faceParticleStore.setHide(true);
        homeStore.setShowView(false);
        this.quitTimeout && clearTimeout(this.quitTimeout);
        this.stopResTimeOut && clearTimeout(this.stopResTimeOut);
        this.showNameTimeout && clearTimeout(this.showNameTimeout);
        this.textListener && this.textListener.removeListener();
        this.startRepositionTextListener&&this.startRepositionTextListener.removeListener();
        this.clearAvoidTimer();
        RegisterUtils.getInstance().setRegisterAsk(false);
        RegisterUtils.getInstance().setFacePrivacyChoose(false);
        global.rootView && global.rootView.setView(null);
        if (global.globalChat && global.globalChat.setShow) {
            global.globalChat.setShow(false);
        }

        if (global.globalMsgBox && global.globalMsgBox.setMsgListVisible){
            global.globalMsgBox.setMsgListVisible(false);
        }

        //退出别说话了状态
        ModeManager.getInstance().signOutShutUpState();

        this.isTemperatureAppear = false;
        this.isTemperatureDisAppear = false;
        global.bodyTemperature && global.bodyTemperature.setShow(false);
        this.mChatViewDisposer();
    };

    public getHomeStore = (): HomeModel => {
        return homeStore;
    };

    public onStatusUpdate = (event?: ComponentEvent): boolean => {
        console.log(TAG, 'FaceTrackSoundLocalizationComponent onStatusUpdate event: ', event);
        if (event) {
            switch (event.status) {
                case ComponentStatusConst.STATUS_TRACK_SUCCESS:
                    if (event.data) {
                        this.person = JSON.parse(event.data);
                    }
                    this.faceTrack = true;
                    return true;
                case ComponentStatusConst.STATUS_TRACK_END:
                    this.faceTrack = false;
                    this.resetTimeout();
                    return true;
                default:
                    return false;
            }
        }
        return false;
    };

    public onFaceTrackFinish = (event?: ComponentEvent): boolean => {
        console.log(TAG, 'onFaceTrackFinish');
        this.faceTrack = false;
        this.resetTimeout();
        return true;
    };

    public fixQueryLocationText(queryText: string): string {
        if (this && queryText) {
            if (queryText.search('XXX') !== -1) {
                let newText = RobotUtils.getInstance().getRandomPlaceInfo();
                queryText = queryText.replace('XXX', newText);
            }
        }
        return queryText;
    }


    public queryByText = (text: string): void => {
        console.log(TAG, 'queryByText', text);
        // let queryText = this.fixQueryLocationText(text);
        speechApi.queryByText(text);
    };

    public resetTimeout = (): void => {

        console.log(TAG, 'resetTimeout faceTrick', this.faceTrack, 'touched', this.touched);
        this.quitTimeout && clearTimeout(this.quitTimeout);
        this.quitTimeout = setTimeout((): void => {
            if (this.touched) {
                this.touched = false;
                this.resetTimeout();
            } else {

                //静止模式，人脸丢失不退出
                if(FeatureConfig.isStaticModeEnable()){
                    console.log(TAG, 'resetTimeout inStaticMode donot cancelWakeUp');
                }else{
                    if (this.faceTrack === false) {
                        //人脸丢失，退出唤醒
                        // HomeUtils.hasAdvert().then((hasAdvert: boolean) => {
                        //     console.log(this.TAG, 'hasAdvert ', hasAdvert);
                        //     if (hasAdvert) {
                        //         advertStore.resetRestTime();
                        //     }
                        // });
                        console.log(TAG, 'resetTimeout faceTrick');
                        this._apiTrigger(HomeEvent.waitTimeout, { quitTimeout: -1 });
                        this.cancelWakeUpUi();
                    }
                }
            }
        }, FeatureConfig.getHomeInvalidTime());
    };

    private cancelWakeUpUi = (): void => {
        console.log(TAG, 'cancelWakeUpUi');
        if (global.globalChat) {
            global.globalChat.setCloseFloatChatView(true);
            global.globalChat.setStopClickAutoTalk(false);
            global.globalChat.setOnceWakeUp(false);
        }

        speechApi.stopTTS();
    };

    public lossFunction = (): void => {
        //clearTimeout(this.quitTimeout);
        speechApi.playText(
            -1,
            I18n.t('noRhisSkill')
        );
    };

    public setTouched = (): void => {
        this.touched = true;
        SilenceManager.getInstance().stopRun();
    };

    public updatePersonAppear = (event?: ComponentEvent): boolean => {
        console.log(this.TAG + ' updatePersonApeear : ', event);
        return RegisterUtils.getInstance().updatePersonApeear(event);
    };

    /**
     * 开始人脸识别  PersonAppearComponent调用
     * @param event 语音数据，用于解析出人名
     */
    public startPersonAppear = (event?: ComponentEvent): boolean => {
        console.log(this.TAG + ' startPersonAppear: ', event);
        return RegisterUtils.getInstance().startPersonAppear(event);
    };

    public wakePersonRecognizeResult = (event?: ComponentEvent): boolean => {
        this.handleWakeKnowPeopleToast(event);
        homeStore.setRecognizeRetry(false);
        return true;
    };

    public greetPersonRecognizeResult = (event?: ComponentEvent): boolean => {
        console.log(this.TAG, 'greetPersonRecognizeResult', event);
        this.handleGreet(event);
        homeStore.setGreeting(false);
        return true;
    };

    public voiceInput(
        intent: string,
        result: any,
        id: any,
        text: any
    ): boolean {
        console.log(
            this.TAG,
            '1111 data',
            'result:' +
            JSON.stringify(result) +
            ', intent:' +
            JSON.stringify(intent)
        );

        console.log(this.TAG, 'voiceInput  result = ', result);
        if (intent === 'register&ask') {
            //通过下面json拿到姓名
            // GlobalVoiceTrigger: ', '{"channel":"","type":3,"result":{"answerTextPlay":true,"card":"{}","intent":"register&register","queryType":2,"sid":"writing_40d36464-d84b-4360-b7d8-db8924a0d0d7","skillData":"{}","slots":"{\\"start\\":[{\\"dict_name\\":\\"\\",\\"slot_type\\":\\"NORMAL\\",\\"text\\":\\"张三\\",\\"value\\":\\"张三\\"}]}","soundAngle":-1,"userText":"我叫张三"},"eventId":-1}'
            let nameValue = result.value;
            console.log(TAG, 'voiceInput isInFaceWhiteList:' + this.isInFaceWhiteList + ' isShowFacePrivacyDialog:' + FeatureConfig.isShowFacePrivacyDialog() + ' nameValue:' + nameValue);
            if (this.isInFaceWhiteList && !FeatureConfig.isShowFacePrivacyDialog()) {
                RegisterUtils.getInstance().setRegisterAsk(true);
            } else {
                RegisterUtils.getInstance().setFacePrivacyChoose(true);
            }
        }

        // if (intent === 'open_app&open_app') {
        //     console.log(this.TAG, 'voiceInput  open_app&open_app ');
        //     if (result.skillData) {
        //         OpenAppAndWebUtils.getInstance().openApp(result);
        //     }
        // }

        return true;
    }

    public setCommandValue(command: any): void {
        this.commandValue = command;
    }

    public startQueryByText = (): void => {
        if (!this.isStoped && this.commandValue && this.commandValue !== '') {
            let fixCommand = this.fixQueryLocationText(this.commandValue);
            speechApi.queryByText(fixCommand);
        }
    };

    public playResWithContentView = (
        type: EMOJI_TYPE,
        contentView: React.ReactNode | null = null
    ): void => {
        console.log('HomeViewModel', type);
        this.emojiPlayerStore.setplayerResType(type);
        this.emojiPlayerStore.setContentView(contentView);

        this.emojiPlayerStore.setFaceOffset(new FaceOffset(0, 0, false));
        this.stopResTimeOut && clearTimeout(this.stopResTimeOut);
        this.stopResTimeOut = setTimeout((): void => {
            if (!this.isStoped) {
                this.emojiPlayerStore.setplayerResType(undefined);
                this.emojiPlayerStore.setContentView(null);
            }
        }, 2000);
    };

    public getDefaultWelcomeContent(): string {
        if (this.defaultWelcomeTts === '' || this.defaultWelcomeTts === undefined || this.defaultWelcomeTts === null) {
            return this.getCommonWakeupContent('');
        } else {
            return this.defaultWelcomeTts;
        }
    }

    public getUnregisterWakeupContent(): string {
        return this.getCommonWakeupContent('');
    }

    public getRegisterWakeupContent(name: string): string {
        return this.getCommonWakeupContent(name + '，');
    }

    private getCommonWakeupContent(pre: string): string {
        if (pre === '') {
            return I18n.t('hello');
        }
        let contents: any[] = [I18n.t('niceMeet'), I18n.t('welcomeYou'), -1];
        let content: any =
            contents[Math.floor(Math.random() * contents.length)];
        if (typeof content == 'string') {
            return pre && pre.length > 0 ? pre + content : I18n.t('hello') + '，' + content;
        } else {
            return pre + this.getCommonByTime();
        }
        return I18n.t('hello');
    }

    private getCommonByTime(): string {
        let date: Date = new Date();
        let hour: number = date.getHours();
        if (hour >= 5 && hour < 10) {
            return I18n.t('sayHelloMorning');
        } else if (hour >= 10 && hour < 12) {
            return I18n.t('sayHelloForenoon');
        } else if (hour >= 12 && hour < 14) {
            return I18n.t('sayHelloNooning');
        } else if (hour >= 14 && hour < 19) {
            return I18n.t('sayHelloAfternoon');
        } else {
            return I18n.t('sayHelloNight');
        }
    }

    public switchLanguage = () => {
        this._uiTrigger(HomeEvent.language, null);
    };

    public switchChooseLanguage = () => {
        this._uiTrigger(HomeEvent.chooseLanguage, null);
    };

    public startClickWakeup = (): void => {
        console.log('HomeViewModel', 'start click');
        this.startShowHomeSkillView();
        let welcomeText = this.getUnregisterWakeupContent();
        this.textListener && this.textListener.removeListener();
        this.textListener = new TextListener();
        this.textListener.setFinish((): void => {
            console.log(this.TAG, 'play welcome tts end');
        });
        speechApi.playText(this.textListener.getId(), welcomeText);
        ReportUtils.reportTTSPos(welcomeText, 1);
    };

    public startFindPersonWakeup = (data: any): void => {
        console.log('HomeViewModel', data);
        let welcomeText = this.showFindPersonText(data);
        console.log(TAG, 'startFindPersonWakeup welcomeText', welcomeText);
        this.textListener && this.textListener.removeListener();
        this.textListener = new TextListener();
        if (homeStore.isPlayMaskTts()) {
            welcomeText = welcomeText + I18n.t('maskToast');
        }
        if (!welcomeText || welcomeText.length <= 0) {
            welcomeText = I18n.t('hello');
        }
        this.textListener.setFinish((): void => {
            console.log('HomeViewModel', "finish play welcome tts");
            this.startVisualWakeUp();
            if (homeStore.isShowRecommendView()) {
                this.recommendView && this.recommendView.startCountDownTimer();
            }
        });

        if(welcomeText && welcomeText.length > 0){
            console.log('HomeViewModel', "start play welcome tts [" + welcomeText +"]");
            speechApi.playText(this.textListener.getId(), welcomeText);
        }



        if (!this.isVip) {
            ReportUtils.reportTTSPos(welcomeText, 1);
        }

    };

    public startShowHomeSkillView = (): void => {
        console.log('HomeViewModel', 'start show home view');
        this.emojiPlayerStore.setplayerResType(undefined);
        this.emojiPlayerStore.setContentView(null);
        if (global.recognition) {
            global.recognition.setGlobalRobotViewShow(true);
            global.recognition.setShow(true);
            global.recognition.setGuideShow(true);
        }
        this.emojiPlayerStore.setShow(false);
        homeStore.setShowMaskView(homeStore.getNeedMaskView());
        homeStore.setNeedMaskView(false);
        this.showEyeLeft();
        this.faceParticleStore.setHide(false);
        global.globalChat && global.globalChat.setOnceWakeUp(true);
        homeStore.setShowView(true);
        console.log(TAG, 'demo mode enable', FeatureConfig.isDemoModeEnable(),
            this.resetPersonDisappear);
        this.resetTimeout();
        speechApi.setRecognizeMode(FeatureConfig.isEnableRecognizeContinueSwitch());
        if (!homeStore.getRecommend().enabled) {
            SilenceManager.getInstance().startRun(this);
        }
        this.skillViewShowed = true;
        this.isTemperatureAppear = true;
    };

    public clickSkillItem(skill: any, skillTip: any): void {
        console.log("HomePage", "to skill " + skill.function)
        if (this && skill) {
            switch (skill.function) {
                case 'interview':
                    this._uiTrigger(HomeEvent.reception, {});
                    break;
                case 'take_me_there':
                    this._uiTrigger(HomeEvent.queryLocation, {});
                    break;
                case 'cruise':
                    //巡逻启动模式 点击大图标 3 语音 1 定时 2
                    let result;
                    result = { queryType: 3, activeTriggerAfterInterrupt: true };
                    console.log(TAG,'result: ' + JSON.stringify(result));
                    this._uiTrigger(HomeEvent.cruise, result);
                    break;
                case 'guide':
                    this._uiTrigger(HomeEvent.guide, {});
                    break;
                case 'dance':
                    this._uiTrigger(HomeEvent.dance, {});
                    break;
                case 'group_photo':
                    this._uiTrigger(HomeEvent.groupPhoto, {});
                    break;
                case 'customer_services':
                    this.lossFunction();
                    break;
                default:
                    this.queryByText(skillTip);
                    break;
            }
        }
    }



    public getSoundParams(): SoundLocalizationParam | undefined {
        return this.soundLocalizationParam;
    }

    public setSoundParams(soundParams: SoundLocalizationParam): void {
        this.soundLocalizationParam = soundParams;
    }

    public getFaceTrackParams(): StandardFaceTrackParam | undefined {
        return this.standardFaceTrackParam;
    }

    public setFaceTrackParams(faceTrackParams: StandardFaceTrackParam): void {
        this.standardFaceTrackParam = faceTrackParams;
    }

    public getAvoidWakeupState(): boolean {
        return this.avoidWakeUp;
    }

    public receiveStopLookEvent(): void {
        speechApi.playText(-1, I18n.t('ok'));
        if (!this.avoidWakeUp) {
            this.avoidWakeUp = true;
        }
        this.setSoundParams(new SoundLocalizationParam());
        let trackParam = new StandardFaceTrackParam();
        trackParam.isAllowMoveBody = !(RobotInfo.isCharging);
        this.setFaceTrackParams(trackParam);
        this.startResetHead();
        this.resetAvoidTimer();
    };

    private startResetHead(): void {
        console.log('HomeViewModel', 'startResetHead');
        if (!this.commandListener) {
            this.commandListener = new CommandListener();
        } else {
            this.commandListener.removeListener();
        }
        this.commandListener.addListener(CommandListener.EVENT_RESULT, (result: number, message: string): void => {
            console.log('HomeViewModel', 'reset head--> result=' + result + ' message=' + message);
        });
        RobotApi.resetHead(this.commandListener.getId());
        this.commandListener.removeListener();
    }

    private clearAvoidTimer(): void {
        this.avoidTimer && clearTimeout(this.avoidTimer);
    }

    private resetAvoidTimer = (): void => {
        this.avoidTimer && clearTimeout(this.avoidTimer);
        this.avoidTimer = setTimeout((): void => {
            this.avoidWakeUp = false;
        }, 4000);
    };

    public updateEmojiAndHomeBGImage = (): void => {
        console.log('HomeViewModel', 'update bg url:' + homeStore.getEmojiBackgroundUrl() + '  ' + homeStore.getBackgroundUrl());
        this.faceParticleStore.setBgSource(homeStore.getBackgroundUrl());
        this.emojiPlayerStore.setBgSource(homeStore.getEmojiBackgroundUrl());
    };


    /**
     * 语音触发开始巡逻
     * @param params
     */
    public handleCruiseVoice(): void {

        console.log(TAG, 'handleCruiseVoice hasCruiseTask: ' + this.hasCruiseTask());
        let result;
        result = { activeTriggerAfterInterrupt: true };
        this._voiceTrigger(HomeEvent.cruise, result);

    }


    public handleGuideVoice(params: any): void {
        console.log(this.TAG, 'handleGuideVoice', params);
        try {
            let slots = JSON.parse(params.slots);
            let destination = slots.destination[0].value;
            let locationEstimateUtil = new LocationEstimateUtil();
            if (destination) {
                locationEstimateUtil.isInPlace(destination, 1)
                    .then((bInPlace: boolean): void => {
                        if (bInPlace) {
                            speechApi.playText(-1,
                                I18n.t('hereIs') + `${destination}` + I18n.t('xxLocations')
                            );
                        } else {
                            this._voiceTrigger(HomeEvent.queryLocation, params);
                        }
                    })
                    .catch((): void => {
                        this._voiceTrigger(HomeEvent.queryLocation, params);
                    });
            } else {
                this._voiceTrigger(HomeEvent.queryLocation, params);
            }
        } catch (e) {
            this._voiceTrigger(HomeEvent.queryLocation, params);
        }
    }

    public handleNavigation(result: any): void {
        let locationEstimateUtil = new LocationEstimateUtil();
        locationEstimateUtil.isRobotEstimate().then((isEstimate: boolean): void => {
            if (isEstimate) {
                this._voiceTrigger(HomeEvent.navigation, result);
            } else {
                this.startReposition();
            }
        }).catch((): void => {
            this.startReposition();
        });
    }

    private startReposition(): void {
        this.startRepositionTextListener && this.startRepositionTextListener.removeListener();
        this.startRepositionTextListener = new TextListener();
        this.startRepositionTextListener.setFinish((): void => {
            Broadcast.sendBroadcast('action_reposition',
                { repositionVision: true });
        });
        speechApi.playText( this.startRepositionTextListener.getId(), I18n.t('pleaseSetEstimate'));
    }

    public showFindPersonText = (eventData: any): string => {
        this.isVip = false;
        if (this.isStoped) {
            console.log('HomeViewModel', 'the viewmodel has stoped');
            return '';
        }
        let welcomeText = '';
        try {
            let data = JSON.parse(eventData);
            console.log(this.TAG, 'quality', String(data.quality));
            if (data.quality) {
                ReportUtils.reportMaskDetection(data.quality);
            }

            //口罩佩戴播报与提示框显示逻辑
            let recommend;
            try {
                recommend = JSON.parse(data.mWelcomeActions && data.mWelcomeActions.length > 0 && data.mWelcomeActions[0].recommend);
            } catch (e) {
                console.log('HomeViewModel', 'parse mWelcomeActions error1:' + e);
            }
            if (!recommend && data && data.data && data.data.actions && data.data.actions[0].recommend) {
                console.log('HomeViewModel', 'mWelcomeActions Null and parse actions: ' + data.data.actions[0].recommend);
                recommend = data.data.actions[0].recommend;
                welcomeText = data.data.actions[0].tts.value;
            }
            if (data.quality && data.quality === '0' && FeatureConfig.isMaskDetectionEnable()) {
                if (!data.role || data.role !== 'vip') {
                    homeStore.setNeedMaskView(true);
                    if (recommend && recommend.enabled) {
                        homeStore.setPlayMaskTts(false);
                    } else {
                        homeStore.setPlayMaskTts(true);
                    }
                }
            }

            let pName = '';
            if (data.name != null && data.name.length > 0) {
                pName = RobotUtils.getInstance().filterText(data.name);
            }
            this.personName = pName;
            console.log(
                'HomeViewModel',
                'Visual WakeUp data:' + JSON.stringify(data),
                pName
            );

            // 唤醒时长埋点，记录人脸信息
            PersonDuration.personId = data.userId === undefined ? '' : data.userId;
            PersonDuration.userName = pName === undefined ? '' : pName;
            PersonDuration.gender = data.gender === undefined ? '' : data.gender;
            PersonDuration.age = data.age === undefined ? '' : data.age;

            //如果识别出人名
            if (pName && pName.length > 0) {
                this.playResWithContentView(
                    EMOJI_TYPE.TYPE_ACQUAINTANCE,
                    this.getCrownTextView()
                );
            }

            //推荐对话框
            if (recommend && recommend.enabled) {
                console.log('HomeViewModel', 'Show recommend dialog');
                homeStore.setRecommendAndShow(recommend, true);
            }
            //若后台配置了欢迎语内容
            if (
                data.mWelcomeActions &&
                data.mWelcomeActions.length > 0 &&
                data.mWelcomeActions[0] &&
                data.mWelcomeActions[0].action === 'play_tts' &&
                data.mWelcomeActions[0].value &&
                data.mWelcomeActions[0].value.length > 0
            ) {
                return data.mWelcomeActions[0].value;
            } else if (
                data.mWelcomeActions &&
                data.mWelcomeActions.length > 0 &&
                data.mWelcomeActions[0] &&
                data.mWelcomeActions[0].action === 'query_by_text' &&
                data.mWelcomeActions[0].helloTTS &&
                data.mWelcomeActions[0].helloTTS.length > 0
            ) {
                this.setCommandValue(data.mWelcomeActions[0].value);
                this.isVip = true;
                return data.mWelcomeActions[0].helloTTS;
            } else {
                if (pName && pName.length > 0) {
                    return this.getRegisterWakeupContent(pName);
                } else {
                    if (
                        data &&
                        data.data &&
                        data.data.actions &&
                        data.data.actions.length > 0 &&
                        data.data.actions[0] &&
                        data.data.actions[0].action === 'play_tts' &&
                        data.data.actions[0].tts &&
                        data.data.actions[0].tts.value &&
                        data.data.actions[0].tts.value.length > 0
                    ) {
                        console.log(TAG, 'showFindPersonText Say actions.value', data.data.actions[0].tts.value);
                        return data.data.actions[0].tts.value;
                    } else {
                        console.log(TAG, 'showFindPersonText Say local wakeup content');
                        //若后台没有配置欢迎语
                        return this.getDefaultWelcomeContent();
                    }
                }
            }
        } catch (e) {
            console.log('HomeViewModel', 'error2:' + e);
        }

        return welcomeText;
    };

    private getCrownTextView(): React.ReactNode {
        console.log('HomeViewModel', 'getContentView:' + this.personName);
        return (
            <View
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginTop: 250,
                    width: '100%',
                    position: 'absolute',
                    zIndex: 1
                }}
            >
                <Text
                    style={{
                        fontSize: 25,
                        color: 'white',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    {this.personName}
                </Text>
                <Text
                    style={{
                        fontSize: 25,
                        color: 'white',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                   ，{I18n.t('welcome1')}
                </Text>
            </View>
        );
    };

    public startVisualWakeUp = (): void => {
        console.log('HomeViewModel', 'startVisualWakeUp', this.isStoped);

        if (this.isStoped) {
            return;
        }
        this.startShowHomeSkillView();
        console.log(TAG, 'startVisualWakeUp start queryByText');
        if (this.commandValue && this.commandValue !== '') {
            this.showNameTimeout && clearTimeout(this.showNameTimeout);
            this.showNameTimeout = setTimeout((): void => {
                console.log(TAG, 'showNameTimeout execute');
                this.startQueryByText();
            }, 1000);
        }
    };

    public onPersonDisappearFinish = (event?: ComponentEvent): boolean => {
        console.log(TAG, 'onPersonDisappearFinish event ', event, 'touched ', this.touched);
        if (this.touched && !FeatureConfig.isStaticModeEnable()) {
    this.touched = false;
            //this.serResetPersonDisappear(false);
            this.setResetPersonDisappear(true);
            return true;
        }

        // HomeUtils.hasAdvert().then((hasAdvert: boolean) => {
        //     console.log(this.TAG, 'hasAdvert ', hasAdvert);
        //     if (hasAdvert) {
        //         advertStore.resetRestTime();
        //     }
        // });
        this._apiTrigger(HomeEvent.waitTimeout, { quitTimeout: -1 });
        this.cancelWakeUpUi();
        return true;
    };

    public setResetPersonDisappear = (isOpen: boolean): void => {
        this.resetPersonDisappear = isOpen;
    };
    public getResetPersonDisappear = (): boolean => {
        console.log(TAG, 'getResetPersonDisappear ');
        return this.resetPersonDisappear;
    };

    public onConfirmVoice(): boolean {
        if (homeStore.isShowRecommendView()) {
            this.recommendView && this.recommendView.confirmRecommend();
            return true;
        } else {
            return false;
        }
    }

    public closeRecommendView(): void {
        if (homeStore.isShowRecommendView()) {
            this.recommendView && this.recommendView.cancelRecommend();
        }
    }

    private handleWakeKnowPeopleToast(event: ComponentEvent) {
        console.log(this.TAG + ' startPersonAppear: ', event);
        if (event && event.data) {
            let personData = JSON.parse(event.data);
            if (personData.name && personData.name.length > 0) {
                let name = personData.name.substr(0, 7);
                homeStore.setWakeKnowPeopleToastAndShow(
                    name + '，' + this.getCommonByTime());
            }
        }
    }

    private handleGreet(event: ComponentEvent) {
        console.log(this.TAG + ' handleGreet: ', event);
        if (event && event.data) {
            global.globalChat && global.globalChat.setCloseFloatChatView(true);
            global.recognition && global.recognition.setGlobalRobotViewShow(false);
            global.recognition && global.recognition.setShow(false);
            this.emojiPlayerStore.setContentView(null);
            this.emojiPlayerStore.setShow(true);
            this.startFindPersonWakeup(event.data);
        }
    }

    public showMsgBox() {
        // 通知栏没有消息时不打开消息盒子并提示用户
        if (global.globalMsgBox && global.globalMsgBox.getNotifySum){
            console.log(TAG, "notify msg sum: " + global.globalMsgBox.getNotifySum())
            if (global.globalMsgBox.getNotifySum() < 1){
                ToastAndroid.showWithGravity(I18n.t('noMessge'), ToastAndroid.SHORT, ToastAndroid.CENTER);
                return;
            }
        }
        if (global.globalMsgBox && global.globalMsgBox.setMsgListVisible){
            global.globalMsgBox.setMsgListVisible(true);
        }
    }

    /**
     * 是否存在巡逻任务
     * @returns
     */
    private hasCruiseTask(): boolean {
        return triggerManager.hasTask() && triggerManager.getTaskName() === TriggerChannel.cruise;
    }
}
