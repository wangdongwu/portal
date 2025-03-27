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
import { DeviceEventEmitter, Text, View } from 'react-native';
import {
    BaseViewModel,
    CommandListener,
    ComponentEvent,
    ComponentResultConst,
    ComponentStatusConst,
    DataCenterUtils,
    EmojiPlayerModel,
    EmojiPlayerView,
    LocationEstimateUtil,
    ModuleData,
    RobotApi,
    SettingConst,
    SettingsUtil,
    speechApi,
    TextListener,
    triggerManager,
    DanceOperation,
    LIGHT_EFFECT_TYPE,
    emojiPlayerModel,
    FaceOffset,
    UpdateData,
    BubbleView,
    UpdateDataListener
} from 'orionos-eve-core';
import { WakeUpEvent, WakeUpResult } from './WakeUpEvent';
import { wakeUpStore } from '../../model/WakeUpModel';
import { ModuleRemoteGreet } from '../../data/ModuleRemoteGreet';
import { ModuleHomeRide } from '../../data/ModuleHomeRide';
import { homeRideModel } from '../../model/HomeRideModel';
import { SilenceManager } from '../../model/SilenceManager';
import { FeatureConfig } from '../../base/config/FeatureConfig';
import { homeStore } from '../../model/HomeModel';
import { PreWakeUpBean } from '../prewakeup/PreWakeUpBean';
import { preWakeUpStore } from '../prewakeup/PreWakeUpModel';
import { RobotInfo } from '../../base/config/RobotInfo';
import { RobotUtils } from '../../base/config/RobotUtils';
import { GuideBackInfo } from '../../base/config/GuideBackInfo';
import { TriggerChannel } from '../../base/constant/TriggerChannel';
import I18n from '../../source/res/I18n';
import { TipCardView } from '../../view/TipCardView';
import I18nView from '../../source/view/I18nView';

const TAG = 'WakeUpViewModel';

export class WakeUpViewModel extends BaseViewModel implements UpdateDataListener {

    private static readonly PRE_WAKE_UP_INTERVAL_TIME: number = 20 * 1000;
    private emojiPlayer!: EmojiPlayerView;
    private quitTimeout?: any;
    private taskTimeout?: any;
    private locationEstimateUtil: LocationEstimateUtil;
    private emojiPlayerListener?: any;

    private goBackInterval = 0;
    private headTurnGroupInerval?: any;
    private TRICK_INTERVAL: number = 1000 * 30;
    private START_TASK_TIME: number = 1000 * 5;

    private readonly IN_PLACE_DISTANCE = 0.5;
    private advertTimer: any;
    private goBackTimerId: any;
    private textListener?: TextListener;
    private isStoped: boolean = false;
    private commandListener?: CommandListener;
    private getPersonPic: boolean = false;
    private defWelcomeTTSTimeout?: any;


    /**
     * 是否正在开启广告 防止广告和预唤醒同时进行
     */
    private isAdvert: boolean = false;

    private goBackPoint = I18n.t('receptionPoint');

    public constructor() {
        super('wakeUp');

        //RobotInfo.resetLanguage();

        console.log(TAG, 'constructor');
        this.goBackPoint = I18n.t('receptionPoint');
        global.globalMode.setReceptionPoint && global.globalMode.setReceptionPoint(this.goBackPoint);
        this.goBackInterval = GuideBackInfo.GUIDE_BACK_DEFAULT_DELAY_TIME;
        GuideBackInfo.initGuideBackData((placeName: string, delay: number) => {
            console.log(TAG, 'initGuideBackData:' + placeName + ' delay: ' + delay);
            this.goBackPoint = placeName;
            this.goBackInterval = delay;
            global.globalMode.setReceptionPoint && global.globalMode.setReceptionPoint(this.goBackPoint);
        });

        this.locationEstimateUtil = new LocationEstimateUtil();
        DataCenterUtils.getInstance()
            .getModuleObject('module_remote_greet')
            .then((data: ModuleRemoteGreet): void => {
                    if (data) {
                        console.log('WakeUpViewModel setMaxDistance' + data.getDistance());
                        wakeUpStore.setMaxDistance(data.getDistance());
                    }
                },
                (error: any): void => {
                    console.log(error);
                }
            );
        DataCenterUtils.getInstance()
            .getModuleObject(ModuleHomeRide.sModuleCode)
            .then(
                (data: any): void => {
                    console.log('get home ride data from memory : ' + data);
                    this._initLoadHomeRideConfig(data);
                },
                (error: any): void => {
                    console.log(error);
                }
            );

        DataCenterUtils.getInstance()
            .getModuleObject('module_skill_home')
            .then(
                (data: any): void => {
                    console.log('HomeViewModel' + 'get data from memory ' + data);
                    this._initLoadSkillConfig(data);
                },
                (error: any): void => {
                    console.log(error);
                }
            );
        DanceOperation.playLightEffect(LIGHT_EFFECT_TYPE.LIGHT_EFFECT_BLUE_LIGHT);
        this.startAdvert();
    }

    // private getBubbleView = (): React.ReactChild => {
    //     return (
    //         <Text style={{backgroundColor: 'red',height: 200, width: 549 ,position: 'absolute',
    //             marginTop: 200}}>I am a tester</Text>
    //     );
    // };
    private getBubbleView = (): React.ReactChild => {
        return (
            <BubbleView
                switchTime={8 * 1000}
                bubbles={homeStore.getBubbles()}
                style={{ height: 170, width: 549,position: 'absolute', marginTop: 180}}
            />
        );
    };

    private getTipCardView = (): React.ReactChild => {
        return (
            <TipCardView
                title={homeStore.getBubbleTitle()}
                contents={homeStore.getBubbles()}
            />
        );
    };

    private _initLoadSkillConfig(skillModule: any): void {
        console.log('WakeUpViewModel:', '_initLoadSkillConfig:' + JSON.stringify(skillModule) + 'homeStore.getBubbleStyle() ——》' + homeStore.getBubbleStyle());
        if (skillModule) {
            if (skillModule.getTemplateInfo()) {
                homeStore.setTemplateInfo(skillModule.getTemplateInfo());
            }
            let queries = skillModule.getQueries();
            global.recognition && global.recognition.setQueries(queries);
            global.recognition && global.recognition.setGuideArrayForName(global.GuideQueryName.wakeup);
            if (queries && Array.isArray(queries) && queries.length > 0) {
                for (let item of queries) {
                    if ('standardMain' === item.name) {
                        homeStore.setQueryArray(item.query);
                        break;
                    }
                }
            }
            let skills = skillModule.getSkills();
            if (skills && Array.isArray(skills) && queries.length > 0) {
                let skillArray = [];
                for (let skillItem of skills) {
                    if (true === skillItem.display) {
                        skillArray.push(skillItem);
                    }
                }
                homeStore.setSkillArray(skillArray);
            }
            if (!this.isStoped) {
                switch (homeStore.getBubbleStyle()) {
                    case 'Bubble':
                        if (I18nView.t('isShowBubble')) {
                            this.emojiMoveUp(true, true);
                            emojiPlayerModel.setContentView(this.getBubbleView());
                        } else {
                            this.emojiMoveUp(false);
                            emojiPlayerModel.setContentView(null);
                        }
                        break;
                    case 'Card':
                        this.emojiMoveUp(true, false);
                        emojiPlayerModel.setContentView(this.getTipCardView());
                        break;
                    default:
                        this.emojiMoveUp(false);
                        emojiPlayerModel.setContentView(null);
                        break;
                }
            }
        }
    }

    /**
     * 大眼睛位置设置，中间或者向上偏移
     * @param up
     * @param animated
     */
    private emojiMoveUp = (up: boolean, animated: boolean = true): void => {
        if (up) {
            emojiPlayerModel.setFaceOffset(new FaceOffset(0, 50, animated));
        } else {
            emojiPlayerModel.setFaceOffset(new FaceOffset(0, 0, animated));
        }
    };

    private _initLoadHomeRideConfig(homeRide: any): void {
        console.log('WakeUpViewModel', '_initLoadHomeRideConfig:' + JSON.stringify(homeRide));
        if (homeRide) {
            try {
                console.log('WakeUpViewModel', '_initLoadHomeRideConfig: ', homeRide.getRecommendMode(),
                    'get ride', JSON.stringify(homeRide.getRideStrLists));
                homeRideModel.setData(homeRide);
                // homeRideModel.setRecommendMode(homeRide.getRecommendMode());
                // homeRideModel.setSilenceTime(homeRide.getSilenceTtsTime());
                // homeRideModel.setRideStrList(homeRide.getRideStrLists());
                SilenceManager.getInstance().initData();
                console.log('WakeUpViewModel: _initLoadHomeRideConfig: ride: ', homeRideModel.getRideStrList());
            } catch (e) {
                console.log(TAG, 'catch = ', e);
            }
        }
    }

    public updateData(data: UpdateData): void {
        console.log(TAG, 'updateData:' + JSON.stringify(data));
        if (data && data.moduleCode === 'module_ride') {
            DataCenterUtils.getInstance().getModuleObject(data.moduleCode).then((data) => {
                this._initLoadHomeRideConfig(data);
            });
        } else if (data && data.moduleCode === 'module_skill_home') {
            DataCenterUtils.getInstance().getModuleObject(data.moduleCode).then((data) => {
                this._initLoadSkillConfig(data);
            });

            // ReportUtils.reportTextPage();
        } else {

        }
    }

    public getKey = (): string => {
        return 'module_skill_home_key';
    };

    public getDistance(): number {
        return wakeUpStore.maxDistance();
    }

    public getPreWakeUpBean = (callback: (params: any) => void): void => {
        let defaultPreWakeupContents = [
            {
                'tts_url': '',
                'tts_txt': I18n.t('preWakeup')[0],
                'screen_text': I18n.t('preWakeup')[0],
            },
            {
                'tts_url': '',
                'tts_txt': I18n.t('preWakeup')[1],
                'screen_text': I18n.t('preWakeup')[1],
            },
            {
                'tts_url': '',
                'tts_txt': I18n.t('preWakeup')[2],
                'screen_text': I18n.t('preWakeup')[2],
            }];
        DataCenterUtils.getInstance()
            .getModuleObject('module_remote_greet')
            .then((data: ModuleRemoteGreet): void => {
                if (data) {
                    console.log('WakeUpViewModel', 'needMove: ' + data.getNeedMove());
                    console.log('WakeUpViewModel getModuleObject' + data.getContentList());
                    let preWakeupContents = JSON.parse(JSON.stringify(data.getContentList()));
                    let preWakeUpBean = new PreWakeUpBean(data.getDistance(), data.getNeedMove(), preWakeupContents);
                    callback && callback(preWakeUpBean);
                } else {
                    let preWakeUpBean = new PreWakeUpBean(ModuleRemoteGreet.sDefault_Distance, true, defaultPreWakeupContents);
                    callback && callback(preWakeUpBean);
                }
            }, (error: any): void => {
                callback && callback(error);
                console.log(error);
            }).catch((reason: any): void => {
                let preWakeUpBean = new PreWakeUpBean(ModuleRemoteGreet.sDefault_Distance, true, defaultPreWakeupContents);
                callback && callback(preWakeUpBean);
            });
    };

    public setEmojiPlayerStore = (r: EmojiPlayerModel): void => {
        console.log('setEmojiPlayerStore');
        this.emojiPlayerStore = r;
        console.log('setEmojiPlayerStore', r);
        let player = this.emojiPlayerStore.getPlayerRef();
        player && this.setPlayer(player);
    };

    public onStart(): void {
        console.log(TAG, 'onStart');
        RobotApi.updateRobotStatus(RobotApi.ROBOT_STATUS_IDLE);
        this.isStoped = false;
        DataCenterUtils.getInstance().registerListener(this);
        this.emojiPlayerListener = DeviceEventEmitter.addListener(
            'EVENT_PLAYER_TOUCHED',
            (e: any): void => {
                this.onPlayerTouched();
            }
        );
        this.faceParticleStore.setHide(true);
        this.emojiPlayerStore.setShow(true);
        if (global.recognition) {
            global.recognition.setShow(false);
            global.recognition.setGuideShow(false);
            global.recognition.setGuideName(global.GuideQueryName.wakeup)
        }
        this.startResetHead();
        this.startAdjustPosture();
        this.resetQuitTimeout(10 * 1000);
        this.checkSituServiceConfig();
        if (triggerManager.hasTask()) {
            this.taskTimeout = setTimeout((): void => {
                if (RobotInfo.isCharging && this.hasCruiseTask()) {
                    console.log(TAG, 'Current is charging, can\'t start cruise');
                    return;
                }
                triggerManager.recoveryTask();
                // if (triggerManager.hasTask()) {
                //     ModuleChangeReportStatus.Instance().switchTask(triggerManager.getTaskName());
                // }
            }, this.START_TASK_TIME);
        }
        this.startTrick();
        RobotUtils.getInstance().reportWakeupDuration();
    };

    private startAdjustPosture(): void {
        this.isInDistance(I18n.t('receptionPoint')).then((distance: number) => {
            console.log('WakeupViewModel', 'startAdjustPosture: ' + distance);
            //判断的当前点和接待点的距离大于1米就返回不执行接待点归正
            if (distance === -1 || distance > 1) {
                return;
            }
            this.getChargingStatus();
        });
    }

    private getChargingStatus(): void {
        try {
            SettingsUtil.isCharing().then((result: boolean) => {
                console.log(TAG, 'Get charging status : ' + result);
                if (result !== true && this.isStoped === false) {
                    this.resetBody();
                }
            });
        } catch (error) {
            console.log('This feature is not supported in the current version.');
        }
    }

    private resetBody(): void {
        let resumeSpecial = new CommandListener();
        resumeSpecial.addListener(
            CommandListener.EVENT_RESULT,
            (msg: any) => {
                console.log('WakeUpViewModel', 'msg :' + msg);
            }
        );
        RobotApi.resumeSpecialPlaceTheta(resumeSpecial.getId(), I18n.t('receptionPoint'));
        resumeSpecial.removeListener();
    }

    private checkSituServiceConfig(): void {
        FeatureConfig.isOpenInSituService()
            .then((value: boolean): void => {
                if (value || !this.isAlive()) {
                    console.log(TAG, 'situ service has open or vm exit, is alive=' + this.isAlive());
                    return;
                }

                if (GuideBackInfo.getGuideBackPlace()) {
                    console.log(TAG, 'guide go back: interval=' + this.goBackInterval);
                    this.startTimerGoBackTask(this.goBackInterval);
                    return;
                }
                this.checkBackReceptionPointConfig();
            });
    }

    private checkBackReceptionPointConfig(): void {
        FeatureConfig.isOpenBackReceptionPoint()
            .then((value: boolean): void => {
                if (!value || !this.isAlive()) {
                    console.log(TAG, 'don\'t open back reception point or vm exit, is alive=' + this.isAlive());
                    return;
                }
                this.obtainGoBackInterval();

            });
    }

    private obtainGoBackInterval(): void {
        //get go back interval
        FeatureConfig.getBackReceptionIntervalTime()
            .then((value: number): void => {
                console.log(TAG, 'obtainGoBackInterval=' + value);
                if (!this.isAlive()) {
                    console.log(TAG, 'obtainGoBackInterval,vm exit!');
                    return;
                }
                if (value <= 0) {
                    console.log(TAG, 'back reception delay time:' + value);
                    this.startGoBackTask();
                    return;
                }
                this.startTimerGoBackTask(value);
            });
    }

    private startTimerGoBackTask(goBackInterval: number): void {
        console.log(TAG, 'startTimerGoBackTask: interval=' + goBackInterval);
        clearInterval(this.goBackTimerId);
        this.goBackTimerId = setInterval((): void => {
            if (!this.isAlive()) {
                console.log(TAG, 'startTimerGoBackTask,vm exit');
                this.goBackTimerId && clearInterval(this.goBackTimerId);
                return;
            }
            this.startGoBackTask();
        }, goBackInterval);
    }

    private startGoBackTask(): void {
        this.goBackPoint = I18n.t('receptionPoint');
        if (GuideBackInfo.getGuideBackPlace()) {
            this.goBackPoint = GuideBackInfo.getGuideBackPlace();
        }
        this.realStartGoBackTask();
    }

    private realStartGoBackTask(): void {
        console.log(TAG, 'realStartGoBackTask: goBackPoint=' + this.goBackPoint);
        //check is estimate
        this.locationEstimateUtil.isRobotEstimate()
            .then((isEstimate: boolean): void => {
                console.log(TAG, 'realStartGoBackTask: isEstimate= ', isEstimate);
                if (!isEstimate || !this.isAlive()) {
                    console.log(TAG, 'vm exit ->' + this.isAlive());
                    return;
                }
                //check is in destination
                this.locationEstimateUtil.isInPlace(this.goBackPoint, this.IN_PLACE_DISTANCE)
                    .then((bInPlace: boolean): void => {
                        if (bInPlace || !this.isAlive()) {
                            console.log(TAG, ' bInPlace=' + bInPlace + ',is alive->' + this.isAlive());
                            return;
                        }
                        console.log(TAG, 'realStartGoBackTask: bInPlace=', bInPlace);
                        this.startGoBack(this.goBackPoint);
                    })
                    .catch((e: any): void => {
                        console.log(TAG, 'catch=' + e);
                        if (!this.isAlive()) {
                            console.log(TAG, 'isInPlace catch vm exit');
                            return;
                        }
                        this.startGoBack(this.goBackPoint);
                    });
            });
    }

    private isAlive(): boolean {
        return this.status === 'start';
    }

    private startGoBack(goBackPoint: string): void {
        console.log(TAG, 'startGoBack');
        if (RobotInfo.isCharging) {
            console.log(TAG, 'charging dont go back');
            return;
        }
        if (this.hasCruiseTask()) {
            console.log(TAG, 'go back:check background has cruise task!');
            return;
        }
        wakeUpStore.setIsReturn(true);
        this.emojiMoveUp(false);
        this.emojiPlayerStore.setContentView(
            this.showCommonContentView(I18n.t('wakeupWillGoback'))
        );
        this.textListener && this.textListener.removeListener();
        this.textListener = new TextListener();
        this.textListener.setFinish((): void => {
            if (!this.isAlive()) {
                console.log(TAG, 'startGoBack: vm exit');
                wakeUpStore.setIsReturn(false);
                return;
            }
            console.log(TAG, 'start go back');
            this.goBackTimerId && clearInterval(this.goBackTimerId);
            this._apiTrigger(WakeUpEvent.goBack, { destination: goBackPoint });
        });
        speechApi.playText(this.textListener.getId(), I18n.t('leaveWorkLong'));
    }

    private hasCruiseTask(): boolean {
        return triggerManager.hasTask() && triggerManager.getTaskName() === TriggerChannel.cruise;
    }

    private isInPlaceAsync = (callback: (params: any) => void, distance: number = 0.5): void => {
        if (this.locationEstimateUtil) {
            this.locationEstimateUtil
                .isRobotEstimate()
                .then((isEstimate: boolean): void => {
                    if (isEstimate) {
                        let positionName = I18n.t('receptionPoint');
                        this.locationEstimateUtil
                            .isInPlace(positionName, distance)
                            .then((bInPlace: boolean): void => {
                                callback && callback(bInPlace);
                            }).catch((e: any): void => {
                            callback && callback(false);
                        });
                    }
                });
        }
    };

    public resetQuitTimeout = (time: number): void => {
        console.log('WakeUpViewModel resetQuitTimeout:' + time);
        this.quitTimeout = setInterval((): void => {
            console.log('WakeupViewModel', 'timeout isAlreadyPreWakeUp: ' + preWakeUpStore.isAlreadyForward());
            if (!preWakeUpStore.isAlreadyForward()) {
                return;
            }
            if (this.hasCruiseTask()) {
                console.log(TAG, 'check background has cruise task!');
                return;
            }
            this.isInDistance(I18n.t('receptionPoint')).then((distance: number) => {
                console.log('WakeupViewModel', 'distance: ' + distance);
                //判断的当前点和接待点的距离小于0.35，且大于1米就返回不执行
                if (distance <= 0.35 || distance > 1) {
                    console.log('WakeupViewModel', 'isInDistance: ' + distance);
                    return;
                } else {
                    if (!wakeUpStore.isGoBack()) {
                        console.log('WakeupViewModel', 'setIsGoBack: ');
                        wakeUpStore.setIsGoBack(true);
                        DanceOperation.playLightEffect(LIGHT_EFFECT_TYPE.LIGHT_EFFECT_NAVI_BREATH);
                    }
                }
            });
        }, time);
    };


    public isInDistance = (name: string) => {
        return this.locationEstimateUtil.getLocation(name).then((params: any) => {
            console.log('WakeUpViewModel',
                'isInDistance params:',
                params,
                ',typeis:',
                typeof params
            );
            if (params.px && params.py) {
                let px = params.px;
                let py = params.py;
                return this.locationEstimateUtil.getPosition().then((params: any) => {
                    if (params.px && params.py) {
                        let distance = Math.sqrt(
                            Math.pow(px - params.px, 2.0) +
                            Math.pow(py - params.py, 2.0)
                        );
                        console.log('WakeUpViewModel', ': distance : ', distance);
                        return new Promise((resolve, reject) => {
                            resolve(distance);
                        });
                    } else {
                        return new Promise((resolve, reject) => {
                            resolve(-1);
                        });
                    }
                });
            } else {
                return new Promise((resolve, reject) => {
                    resolve(-1);
                });
            }
        });
    };

    public onStop(): void {
        console.log(TAG, 'onStop');
        RobotApi.updateRobotStatus(RobotApi.ROBOT_STATUS_BUSY);
        this.emojiMoveUp(false);
        emojiPlayerModel.setContentView(null);

        this.isStoped = true;
        DataCenterUtils.getInstance().unRegisterListener(this);
        this.textListener && this.textListener.removeListener();
        wakeUpStore.setHeadTurnGroup(false);
        wakeUpStore.setIsReturn(false);
        wakeUpStore.setIsGoBack(false);
        this.quitTimeout && clearInterval(this.quitTimeout);
        this.taskTimeout && clearTimeout(this.taskTimeout);
        this.defWelcomeTTSTimeout && clearTimeout(this.defWelcomeTTSTimeout);
        this.headTurnGroupInerval && clearInterval(this.headTurnGroupInerval);
        this.emojiPlayerListener.remove();
        this.advertTimer && clearInterval(this.advertTimer);
        this.goBackTimerId && clearInterval(this.goBackTimerId);
        RobotApi.stopResumeSpecialPlaceThetaAction();
        this.startResetHead();
        DanceOperation.playLightEffect(LIGHT_EFFECT_TYPE.LIGHT_EFFECT_BLUE_LIGHT);
        this.getPersonPic = false;
    };

    private startResetHead(): void {
        console.log('WakeupViewModel', 'startResetHead');
        if (!this.commandListener) {
            this.commandListener = new CommandListener();
        } else {
            this.commandListener.removeListener();
        }
        this.commandListener.addListener(CommandListener.EVENT_RESULT, (result: number, message: string): void => {
            console.log('WakeUpViewModel', 'reset head--> result=' + result + ' message=' + message);
        });
        RobotApi.resetHead(this.commandListener.getId());
        this.commandListener.removeListener();
    }

    public navigationFinish = (event?: ComponentEvent): boolean => {
        console.log('WakeupViewModel', 'navigationFinish');
        this.isInPlaceAsync((result: boolean) => {
            console.log('WakeupViewModel', 'navigationFinish isAlreadyPreWakeUp: ' + preWakeUpStore.isAlreadyForward() + ' result: ' + result);
            //已经再接待点
            if (result) {
                wakeUpStore.setIsGoBack(false);
                preWakeUpStore.setAlreadyForward(false);
            } else {
                wakeUpStore.setIsGoBack(true);
            }
        }, 0.35);

        DanceOperation.playLightEffect(LIGHT_EFFECT_TYPE.LIGHT_EFFECT_BLUE_BREATH);
        this.startTrick();
        return true;
    };

    public onFinish = (event?: ComponentEvent): boolean => {
        if (event) {
            if (event.status === ComponentResultConst.RESULT_SUCCESS && event.data) {
                event.status = WakeUpResult.RESULT_FIND_PERSON;
                console.log('WakeUpViewModel', 'RESULT_FIND_PERSON');
                // wakeUpStore.setComponentEvent(event);
                if(this.dealWithPersonInfo(event)){
                    //直接唤醒
                    this.startVisualWakeUp(event.data);
                } else {
                    //获取默认欢迎语
                    let defwelcomListener = new CommandListener();
                    defwelcomListener.addListener(CommandListener.EVENT_RESULT, (message: any): void => {
                        clearTimeout(this.defWelcomeTTSTimeout);
                        console.log(TAG, 'get default welcome tts, message=' + JSON.stringify(message) +
                            " isStoped=" + this.isStoped);
                        if(this.isAlive() && !this.isStoped){
                            if(message.result === 1){
                                this.startVisualWakeUp(message.message);
                            } else {
                                this.startVisualWakeUp(event.data);
                            }
                        }
                        defwelcomListener.removeListener();
                    });
                    RobotApi.getDefWelcomeTTS(defwelcomListener.getId());
                    this.defWelcomeTTSTimeout = setTimeout(
                        (): void => {
                            console.log(TAG, "get default welcome tts timeout, startVisual wakeup." +
                                " isStoped=" + this.isStoped);
                            if (!this.isStoped) {
                                this.startVisualWakeUp(event.data);
                            }
                        }, 1000);
                }
                return true;
            }
        }
        return false;
    };

    private dealWithPersonInfo = (event?: ComponentEvent): boolean => {
        console.log(TAG, "deal whith person, id:"+event.data.id +" getpic? "+this.getPersonPic);
        //红框唤醒或者获取照片失败时返回false
        if(event.data.id < 0 || (this.getPersonPic===false) ){
            return false;
        }
        return true;
    }

    public navigationOnstatusUpdate = (event?: ComponentEvent): boolean => {
        if (event) {
            console.log('WakeupViewModel', ' navigationOnstatusUpdate:' + event.status);
            if (event.status === ComponentStatusConst.STATUS_START_NAVIGATION) {
                DanceOperation.playLightEffect(LIGHT_EFFECT_TYPE.LIGHT_EFFECT_NAVI_BREATH);
            }
        }
        return true;
    };

    public onStatusUpdate = (event?: ComponentEvent): boolean => {
        if (event) {
            console.log('WakeupViewModel', ' event:' + event.status);
        }
        if (event && event.status === ComponentStatusConst.STATUS_PRE_WAKEUP) {
            console.log('ComponentStatusConst.STATUS_PRE_WAKEUP');
            let currentTime = new Date().getTime();
            if (!wakeUpStore.isGoBack() && currentTime - wakeUpStore.lastPreWakeUpTime() > WakeUpViewModel.PRE_WAKE_UP_INTERVAL_TIME) {
                // wakeUpStore.setComponentEvent(event);
                this.processPreWakeUp(event.data);
            }
            return true;
        } else if(event && event.status === ComponentStatusConst.STATUS_PICTURE_PATH) {
            this.getPersonPic = true;
        }
        return false;
    };

    private processPreWakeUp(eventData: any): void {
        console.log('WakeUpViewModel', 'processPreWakeUp isAdvert ', this.isAdvert);
        if (!this.isAdvert) {
            //如果先进行的预唤醒 清除advertTimer 防止同时触发广告
            this.advertTimer && clearInterval(this.advertTimer);
            this.executePreWakeUp(eventData);
        }
    };

    private executePreWakeUp(eventData: any) {
        FeatureConfig.isPreWakeupEnable().then((result: boolean) => {
            console.log('WakeUpViewModel', 'processPreWakeUp eventData:' + eventData + ' isCharging: ' + RobotInfo.isCharging + ' enablePre: ' + result);
            if (!result) {
                return;
            }
            //当前正在充电，禁止预唤醒向前走
            if (RobotInfo.isCharging) {
                return;
            }
            this.getPreWakeUpBean((preWakeUpBean: any) => {
                console.log('WakeUpViewModel', '==========================getPreWakeUpBean:' + JSON.stringify(preWakeUpBean));
                if (preWakeUpBean && preWakeUpBean instanceof PreWakeUpBean) {
                    wakeUpStore.setLastPreWakeUpTime(new Date().getTime());
                    this.triggerPreWakeUp(preWakeUpBean);
                }
            });
        });
    }

    private startVisualWakeUp(eventData: any): void {
        console.log('WakeUpScreen', 'startVisualWakeUp');
        let data = JSON.parse(eventData);
        console.log('WakeUpScreen', data);
        speechApi.setRecognizeMode(FeatureConfig.isEnableRecognizeContinueSwitch());
        if (data.name && data.name.length > 0) {
            this.triggerRecognize(eventData);
        } else {
            this.triggerFindPerson(eventData);
        }
    };

    public onPlayerTouched = (): void => {
        console.log(TAG, 'onPlayerTouched');
        this._uiTrigger(WakeUpEvent.click, {});
    };

    public setPlayer = (emojiPlayer: EmojiPlayerView): void => {
        this.emojiPlayer = emojiPlayer;
    };

    public showCommonContentView = (centerText: string): React.ReactNode => {
        return (
            <View
                style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginTop: 1414 / 3.5,
                    width: '100%',
                    position: 'absolute',
                    zIndex: 1
                }}
            >
                <Text style={{ fontSize: 150 / 3.5, color: 'white', textAlign: 'center' }}>
                    {centerText}
                </Text>
            </View>
        );
    };


    public stopPlayer = (): void => {
        this.emojiPlayerStore.setplayerResType(undefined);
        this.emojiPlayerStore.setContentView(null);
        this.emojiPlayerStore.setShow(false);
    };

    public triggerRecognize = (data: any): void => {
        this._apiTrigger(WakeUpEvent.recognizePerson, data);
    };

    public triggerFindPerson = (data: any): void => {
        this._apiTrigger(WakeUpEvent.findPerson, data);
    };

    public triggerPreWakeUp = (data: any): void => {
        this._uiTrigger(WakeUpEvent.preWakeUp, data);
    };

    private startTrick(): void {
        this.headTurnGroupInerval && clearInterval(this.headTurnGroupInerval);
        this.headTurnGroupInerval = setInterval(
            (): void => {
                if (RobotInfo.isCharging) {
                    console.log(TAG, 'charging do not trick');
                    return;
                }
                if (FeatureConfig.isTrickEnable()) {
                    this.locationEstimateUtil
                        .isRobotEstimate()
                        .then((isEstimate: boolean): void => {
                            console.log('WakeUpViewModel startTrick timeout isEstimate ', isEstimate);
                            if (isEstimate === true) {
                                this.locationEstimateUtil
                                    .isInPlace(I18n.t('receptionPoint'), 0.8)
                                    .then((inPlace: boolean): void => {
                                        console.log('WakeUpViewModel isInPlace 接待点 ', inPlace);
                                        if (inPlace) {
                                            wakeUpStore.setHeadTurnGroup(true);
                                        }
                                    });
                            }
                        });
                }
            }, this.TRICK_INTERVAL);
    }

    public onHeadTurnGroupFinish = (event?: ComponentEvent): boolean => {
        console.log('WakeUpViewModel onHeadTurnGroupFinish complete startTrick');
        wakeUpStore.setHeadTurnGroup(false);
        return true;
    };

    public startAdvert(): void {
        // console.log('WakeUpViewModel', 'Advert start from Wakeup');
        // this.advertTimer && clearInterval(this.advertTimer);
        // this.advertTimer = setInterval(() => {
        //     if (FeatureConfig.isAdsEnable()) {
        //         DataCenterUtils.getInstance()
        //             .getModuleObject(ModuleAdvert.sModuleCode)
        //             .then((data: any) => {
        //                 if (data != undefined && data.getAdvert()) {
        //                     this.advertList = JSON.parse(JSON.stringify(data.getAdvert().advertList));
        //                     this.advertCount = data.getAdvert().advertCount;
        //                     return Promise.resolve(this.advertList && this.advertList.length > 0 && this.advertCount > 0);
        //                 } else {
        //                     return false;
        //                 }
        //             })
        //             .then((isAdvertData: boolean) => {
        //                 console.log('WakeUpViewModel', 'getAdvertData isAdvertData:' + isAdvertData);
        //                 if (isAdvertData) {
        //                     this.isAdvert = true;
        //                     this.executeAdvert();
        //                 }
        //             }).catch((e: any) => {
        //             console.log('WakeUpViewModel', 'e' + e);
        //         });
        //     }
        // }, 10 * 1000);
        //}, advertStore.getRestTime());
    }

    private executeAdvert() {
        DeviceEventEmitter.emit(
            ModuleData.RECEIVE_CORESERVICE_STATUS_UPDATE, '{"modulecode":"module_ads","result":"success"}'
        );
        // if (!advertStore.isStopPlay()) {
        //
        // }
        this._apiTrigger(WakeUpEvent.advert, {});
    }

    public updateEmojiAndHomeBGImage = (): void => {
        console.log('WakeUpViewModel', 'update bg url:' + homeStore.getEmojiBackgroundUrl() + '  ' + homeStore.getBackgroundUrl());
        this.emojiPlayerStore.setBgSource(homeStore.getEmojiBackgroundUrl());
        this.faceParticleStore.setBgSource(homeStore.getBackgroundUrl());
    };
}
