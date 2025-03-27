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
import { AsyncStorage } from 'react-native';
import { observable, action, computed } from 'mobx';
import { speechApi, ComponentResultConst, ComponentEvent } from 'orionos-eve-core';
import { RegisterAndAsk, ReportUtils } from './ReportUtils';
import I18n from '../source/res/I18n';

/**
 * “你认识我吗”组件逻辑
 */
export class RegisterUtils {
    private readonly TAG = 'RegisterUtils base';

    //"你认识我吗"上报信息数据
    private registerResult: number = 1;//1.成功，2.失败
    private registerReason: number = 0; //1.超时，2.质量不佳，3.其他
    @observable public isFacePrivacyChoose: boolean = false;
    @observable public isRegisterAsk: boolean = false;
    public static mInstance: RegisterUtils;

    private constructor() {
    }

    public static getInstance(): RegisterUtils {
        if (this.mInstance == null) {
            this.mInstance = new RegisterUtils();
        }
        return this.mInstance;
    }

    @action public setFacePrivacyChoose = (bRegisterAsk: boolean): void => {
        console.log(this.TAG + 'setRegisterAskChoose', bRegisterAsk);
        this.isFacePrivacyChoose = bRegisterAsk;
    };

    public getFacePrivacyChoose = (): boolean => {
        return this.isFacePrivacyChoose;
    };

    @action public setRegisterAsk = (bRegisterAsk: boolean): void => {
        console.log(this.TAG + 'setRegisterAsk', bRegisterAsk);
        this.isRegisterAsk = bRegisterAsk;
    };

    public getRegisterAsk = (): boolean => {
        return this.isRegisterAsk;
    };

    public updatePersonApeear = (event?: ComponentEvent): boolean => {
        console.log(this.TAG + '照片路径onStatusUpdate ', event);
        if (event && event.status) {
            let path = event.data;
            console.log(this.TAG, ' 照片路径 update photo path: ' + path);
            let photoPath = String(path);
        }
        return false;
    };

    /**
     * 开始人脸识别  PersonAppearComponent调用
     * @param event 语音数据，用于解析出人名
     */
    public startPersonAppear = (event?: ComponentEvent): boolean => {
        console.log(this.TAG + '识别结果onFinish ', event);
        const TIME_OUT = 1;
        const POOR_QUALITY = 2;
        const OTHER = 3;
        const SUCCESS = 1;
        const FAIL = 2;
        if (event && event.status) {
            switch (event.status) {

                case ComponentResultConst.RESULT_SUCCESS:

                    try {
                        if (null != event.data) {
                            let personData = JSON.parse(event.data);
                            console.log(this.TAG, '人名：' + personData.name);//personData.name是注册成功的名字，不是语音我叫XXX的名字
                            let name = personData.name;
                            let params = { name: name };
                            AsyncStorage.setItem('registerName',JSON.stringify(params));

                            // registerModel.setRegisterSuccessName(name);
                            console.log(this.TAG, 'name人名：' + name);
                            if (name) {
                                speechApi.playText(-1, I18n.t('iKoneYourName') + name);
                            } else {
                                let scene = global.SceneManager && global.SceneManager.getScene('register');
                                console.log(this.TAG, 'Scene：' + scene);
                                if (!scene) {
                                    speechApi.playText(-1, I18n.t('letMeRememberYouNoScene'));
                                } else {
                                    speechApi.playText(-1, I18n.t('letMeRememberYou'));
                                }
                            }
                            this.setRegisterResult(SUCCESS);
                            this.setRegisterReasont(0);
                        }
                    } catch (e) {
                        console.log(this.TAG, ' startPersonAppear', e);
                        speechApi.playText(-1, I18n.t('homeRegistNotSee'));
                        this.setRegisterResult(FAIL);
                        this.setRegisterReasont(OTHER);
                    }
                    this.setRegisterAndAskReportInfo();
                    this.setRegisterAsk(false);
                    this.setRegisterAsk(false);
                    return true;
                case ComponentResultConst.RESULT_TIMEOUT:
                    speechApi.playText(-1, I18n.t('homeRegistNotSee'));
                    this.setRegisterResult(FAIL);
                    this.setRegisterReasont(TIME_OUT);
                    this.setRegisterAndAskReportInfo();
                    this.setRegisterAsk(false);
                    return true;
                default:
                    console.log(this.TAG + '1111 识别结果onFinish default');
                    speechApi.playText(-1, I18n.t('homeRegistNotSee'));
                    this.setRegisterAsk(false);
                    this.setRegisterResult(FAIL);
                    this.setRegisterReasont(OTHER);
                    this.setRegisterAndAskReportInfo();
                    this.setRegisterAsk(false);
                    break;
            }
        }
        return false;
    };

    public setRegisterResult = (result: number): void => {
        this.registerResult = result;
    };

    public setRegisterReasont = (reason: number): void => {
        this.registerReason = reason;
    };

    public setRegisterAndAskReportInfo = (): void => {
        const reportInfo = new RegisterAndAsk(
            this.registerResult,
            this.registerReason
        );
        console.log(this.TAG + ' setRegisterAndAskReportInfo: ' + JSON.stringify(reportInfo));
        ReportUtils.registerAndAsk(reportInfo);
    };

}
