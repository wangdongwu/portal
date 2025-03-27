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

import {
    BaseViewModel
    , speechApi
    , Speech
    , TextListener,
    ComponentEvent,
    ComponentErrorConst,
    ComponentResultConst,
    ComponentStatusConst,
    RobotApi,
    CommandListener,
    DanceOperation,
    LIGHT_EFFECT_TYPE
} from 'orionos-eve-core';
import { GoBackEvent } from './GoBackEvent';
import { GoBackModel } from './GoBackModel';
import { TriggerChannel } from '../../base/constant/TriggerChannel';
import I18n from '../../source/res/I18n';
import { GoBackExitType } from '../../biz/goback/GoBackEvent';
import { GuideBackInfo } from '../../base/config/GuideBackInfo';
import { NavErrorInfo, NavErrorType } from '../navigation/NavErrorView';
import { navigationModel } from '../navigation/NavigationModel';

const TAG = 'GoBackViewModel';


export class GoBackViewModel extends BaseViewModel {
    private model: GoBackModel;
    private speech: Speech;
    private cmdListener: CommandListener;

    private speechCallback: TextListener;

    public constructor(model: GoBackModel) {
        super(TriggerChannel.goBack);
        this.model = model;
        this.speech = new Speech();
        this.cmdListener = new CommandListener();
        this.speechCallback = new TextListener();
        this.speechCallback.setFinish((): void => {
            console.log(TAG, ' speech finish ');
            this.finishGoBack();
        });
        this.cmdListener.addListener(CommandListener.EVENT_RESULT, (result: number, message: string): void => {
            console.log(TAG, 'reset head--> result=' + result + ' message=' + message);
        });
        this.hideEmojiPlayer();
    }

    public onStart = (): void => {
        console.log(TAG, 'onStart');
        this.emojiPlayerStore.setContentView(null);
        RobotApi.resetHead(this.cmdListener.getId());
    };

    public exitGoBackWithEmoji = (word: string): void => {
        this.speech.playTextWithEmoji(word, (): void => {
            this.finishGoBack();
        });
    };

    public exitGoBack(exitType: GoBackExitType): void {
        console.log(TAG, 'exitGoBack');
        this._uiTrigger(GoBackEvent.EXIT, { exitType: exitType });
    }

    public finishGoBack(): void {
        console.log(TAG, 'finishGoBack');
        this._uiTrigger(GoBackEvent.FINISH, { exitType: GoBackExitType.OTHER });
    };

    private exitGoBackByTTS(text: string): void {
        speechApi.playText(this.speechCallback.getId(), text);
    }

    private playTTS(text: string): void {
        console.log(TAG, 'playTTS->' + text);
        this.speech.playText(text, (): void => {
        });
    }

    public onGoBackFinish = (event?: ComponentEvent): boolean => {
        console.log(TAG, 'onGoBackFinish' + JSON.stringify(event));
        if (event && event.status) {
            switch (event.status) {
                case ComponentErrorConst.ERROR_NOT_ESTIMATE:
                    this.exitGoBackByTTS(I18n.t('pleaseSetEstimate'));
                    break;
                case ComponentErrorConst.ERROR_CHARGE_POINT_CAN_NOT_ARRIVE:
                case ComponentErrorConst.ERROR_NAVIGATION_AVOID_TIMEOUT:
                case ComponentResultConst.RESULT_NAVIGATION_FAILURE:
                    this.exitGoBackByTTS(I18n.t('unreachable'));
                    break;
                case ComponentResultConst.RESULT_NAVIGATION_ARRIVED:
                case ComponentErrorConst.ERROR_NAVIGATION_ALREADY_IN_DESTINATION:
                    this.finishGoBack();
                    break;
                case ComponentErrorConst.ERROR_REQUEST_RES_BUSY:
                case ComponentErrorConst.ERROR_REQUEST_RES_FAILED:
                    this.exitGoBackByTTS(I18n.t('legsCanNotMove'));
                    break;
                case ComponentErrorConst.ERROR_DESTINATION_NOT_EXIST:
                case ComponentErrorConst.ERROR_GET_CURRENT_POSE_FAILED:
                case ComponentErrorConst.ERROR_PARAMS_PLACE_NAME_INVALID:
                    this.exitGoBackByTTS(I18n.t('dontExistPlace'));
                    break;
                case ComponentErrorConst.ERROR_NAVIGATION_OUT_MAP:
                    // this.exitGoBackWithEmoji(I18n.t('outMap'));
                    this.handleErrorCode(event?.status, NavErrorType.OUT_MAP);
                    break;
                case ComponentErrorConst.ERROR_NAVIGATION_GLOBAL_PATH_FAILED:
                    // this.exitGoBackWithEmoji(I18n.t('canNotLead1'));
                    this.handleErrorCode(event?.status, NavErrorType.GLOBAL_PATH_FAILED);
                    break;
                case ComponentErrorConst.ERROR_DESTINATION_CAN_NOT_ARRIVE:
                    // this.exitGoBackWithEmoji(I18n.t('unreachable'));
                    this.handleErrorCode(event?.status, NavErrorType.DESTINATION_CAN_NOT_ARRIVE);
                    break;
                case ComponentErrorConst.ERROR_MULTI_ROBOT_WAITING_TIMEOUT:
                    this.handleErrorCode(event?.status, NavErrorType.WAIT_TIMEOUT);
                    break;
                case -32650006:
                    this.handleErrorCode(event?.status, NavErrorType.MULTI_ROBOT_ERROR);
                    break;
                default:
                    this.handleErrorCode(event?.status, NavErrorType.GET_LOST);
                    break;
            }
        }
        return true;
    };


    public onGoBackStatusUpdate = (event?: ComponentEvent): boolean => {
        console.log(TAG, 'onGoBackStatusUpdate', JSON.stringify(event));
        if (event && event.status) {
            switch (event.status) {
                case ComponentStatusConst.STATUS_START_NAVIGATION:
                    //呼吸灯带
                    DanceOperation.playLightEffect(LIGHT_EFFECT_TYPE.LIGHT_EFFECT_NAVI_BREATH);
                    break;
                case ComponentStatusConst.STATUS_OBSTACLES_AVOID:
                    let obsAvoidTts = this.getObsAvoidVoiceByRandom();
                    this.playTTS(obsAvoidTts);
                    break;
                case ComponentStatusConst.STATUS_NAVIGATION_AVOID:
                    if (event.data && event.data === '1') {
                        this.playTTS(I18n.t('locationOccupiedTips'));
                    }
                    break;
                case ComponentStatusConst.STATUS_DISTANCE_WITH_DESTINATION:
                    if (event && event.data !== null && typeof event.data === 'string') {
                        let distance = Number.parseInt(event.data, 10);
                        console.log(TAG, 'distance=' + distance);
                        this.model.upDateDistance(distance);
                    }
                    break;
            }
        }
        return true;
    };

    private handleErrorCode(errorCode?: any, errorType?: NavErrorType) {

        let navErrorInfo: NavErrorInfo;
        switch (errorType) {
            case NavErrorType.WAIT_TIMEOUT:
                navErrorInfo = new NavErrorInfo(errorCode,
                    I18n.t('navErrorTitleWaitTimeout'),
                    I18n.t('navErrorSubTitleWaitTimeout'));
                break;
            case NavErrorType.MULTI_ROBOT_ERROR:
                navErrorInfo = new NavErrorInfo(errorCode,
                    I18n.t('navErrorTitleMultiRobotError'),
                    I18n.t('navErrorSubTitleMultiRobotError'));
                break;
            case NavErrorType.GET_LOST:
            default:
                navErrorInfo = new NavErrorInfo(errorCode,
                    I18n.t('navErrorTitleGetLost'));
                break;
        }
        this.emojiPlayerStore.setShow(false);
        this.emojiPlayerStore.setContentView(null);
        navigationModel.setNavErrorInfo(navErrorInfo);
        navigationModel.setIsShowError(true);
    }

    public onNavErrorConfirm() {
        navigationModel.setIsShowError(false);
        this.exitGoBackByTTS(I18n.t('unreachable'));
    }

    public getObsAvoidVoiceByRandom(): string {
        let obsAvoidVoices = I18n.t('blockWayTips');
        if (obsAvoidVoices.length == 0) {
            return '';
        }
        let index = this.getRandomInt(0, obsAvoidVoices.length - 1);
        console.log(TAG, 'getObsAvoidVoiceByRandom index=' + index);
        return obsAvoidVoices[index];
    }

    private getRandomInt(min: number, max: number): number {
        let range = max - min;
        let rand = Math.random();
        return (min + Math.round(rand * range));
    }

    public onDetectPersonFinish = (event?: ComponentEvent): boolean => {
        console.log(TAG, 'onDetectPersonFinish->event' + event);
        let supportGoBack = GuideBackInfo.isSupportGoBack();
        if(!supportGoBack){
            return true;
        }
        this.exitGoBack(GoBackExitType.VISION);
        return true;
    };

    public getState(): any {
        return this.model.getState();
    }

    public onExit(): void {
        console.log(TAG, 'click exit btn');
        this.exitGoBack(GoBackExitType.CLICK);
    }

    public updateState(destination: string): void {
        this.model.updateDestination(destination);
    }

    public setNavigation(isNavigation: boolean): void {
        this.model.setNavigation(isNavigation);
    }

    public onStop = (): void => {
        console.log(TAG, 'onStop');
        if (this.speechCallback != null) {
            this.speechCallback.removeListener();
        }
        DanceOperation.playLightEffect(LIGHT_EFFECT_TYPE.LIGHT_EFFECT_BLUE_LIGHT);
        this.emojiPlayerStore.setShow(true);
    };


}
