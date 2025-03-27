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

import { speechApi, SpeechCallbackListener, TextListener } from 'orionos-eve-core';
import { PositionPolicy } from '../base/config/PositionPolicy';
import { homeRideModel } from './HomeRideModel';
import { OrderPositionPolicy } from '../base/config/OrderPositioonPolicy';
import { RandomPositionPolicy } from '../base/config/RandomPositionPolicy';
import BsReportManager from '../report/BsReportManager';
import { ReportUtils } from '../utils/ReportUtils';
import I18n from '../source/res/I18n';
import { homeStore } from './HomeModel';
import { HomeViewModel } from '../biz/home/HomeViewModel';
import { RobotInfo } from '../base/config/RobotInfo';
import { FeatureConfig } from '../base/config/FeatureConfig';


export class SilenceManager {

    private static sInstance: SilenceManager = new SilenceManager();
    public TAG: string = 'home SilenceManager';

    private mPolicy: PositionPolicy;
    private mHomeRideList: any[];
    private recommendMode: any;
    private silenceTime: any;
    private guideSpeechtimeout: any;
    private mSpeeechListener: SpeechCallbackListener;
    private textListener: TextListener | undefined;

    private constructor() {
        this.mSpeeechListener = new SpeechCallbackListener();
        this.mSpeeechListener.addListener(SpeechCallbackListener.EVENT_PARRESULT, (): void => {
            this.stopRun();
        });
    }

    public static getInstance(): SilenceManager {
        return this.sInstance;
    }

    public reset() {
        this.mHomeRideList = [];
        this.mPolicy && this.mPolicy.setMaxPosition(0);
    }

    public initData(): void {
        console.log(this.TAG, 'initData');
        if (homeRideModel) {
            if (homeRideModel.getRideStrList() && homeRideModel.getRideStrList().length > 0) {
                this.mHomeRideList = homeRideModel.getRideStrList();
            } else {
                console.log(this.TAG, 'initData default');
                this.mHomeRideList = [
                    {
                        'id': 'default1',
                        'text': I18n.t('homeRide1')
                    },
                    {
                        'id': 'default2',
                        'text': I18n.t('homeRide2')
                    },
                    {
                        'id': 'default3',
                        'text': I18n.t('homeRide3')
                    }
                ];
            }
            console.log(this.TAG, 'mHomeRideList', JSON.stringify(this.mHomeRideList));
            this.recommendMode = homeRideModel.getRecommendMode();
            this.silenceTime = homeRideModel.getSilenceTime();
        }

        console.log(this.TAG, this.recommendMode, this.mPolicy && this.mPolicy.getType());

        if (this.recommendMode === '0') {
            if (this.mPolicy) {
                let type = this.mPolicy.getType();
                if (type !== 0) {
                    this.mPolicy = new OrderPositionPolicy();
                }
            } else {
                this.mPolicy = new OrderPositionPolicy();
            }
        } else {
            if (this.mPolicy) {
                let type = this.mPolicy.getType();
                if (type !== 1) {
                    this.mPolicy = new RandomPositionPolicy();
                }
            } else {
                this.mPolicy = new RandomPositionPolicy();
            }
        }
        console.log(this.TAG, 'policy:' + JSON.stringify(this.mPolicy));
        this.mPolicy.setMaxPosition(this.mHomeRideList.length - 1);
    }

    public startRun(homeViewModel: HomeViewModel): void {
        if (RobotInfo.language === 'zh_GD') {
            console.log(this.TAG, 'language:' + RobotInfo.language + ', disableSilence startRun');
            return;
        }

        console.log(this.TAG,'isSilentChatUp: ' + FeatureConfig.isAllowSilentChatUp());
        if(!FeatureConfig.isAllowSilentChatUp()){
            console.log(this.TAG, 'SilentChatUp switch close, disableSilence startRun');
            return;
        }

        console.log(this.TAG, 'start Run:' + this.mHomeRideList, 'time ', this.silenceTime + ', language:' + RobotInfo.language);
        if (this.mHomeRideList && this.mHomeRideList.length > 0) {
            this.guideSpeechtimeout && clearTimeout(this.guideSpeechtimeout);
            this.guideSpeechtimeout = setTimeout((): void => {
                let isChatViewClosed = global.globalChat && global.globalChat.isFloatChatViewClosed();
                console.log(this.TAG, 'start play silence text', isChatViewClosed);
                if (isChatViewClosed) {
                    let index = this.mPolicy.getPosition();
                    console.log(this.TAG, index);
                    let textData = this.mHomeRideList[index];
                    this.textListener&&this.textListener.removeListener();
                    this.textListener = new TextListener();
                    this.textListener.setFinish((): void => {
                        console.log(this.TAG, 'silence tts finish');
                        if (homeStore.isShowRecommendView()) {
                            homeViewModel.recommendView && homeViewModel.recommendView.startCountDownTimer();
                        }
                    });
                    speechApi.playText(this.textListener.getId(), textData.text);
                    BsReportManager._reportRideData(textData.id, textData.text);
                    ReportUtils.reportTTSPos(textData.text, 2);
                    if (textData.recommend && textData.recommend.enabled) {
                        homeStore.setRecommendAndShow(textData.recommend, false);
                    }
                }
            }, this.silenceTime * 1000);
        }
    }

    public stopRun(): void {
        console.log(this.TAG, 'stop run:' + this.guideSpeechtimeout + ', language:' + RobotInfo.language);
        if (this.guideSpeechtimeout) {
            clearTimeout(this.guideSpeechtimeout);
        }
        this.textListener&&this.textListener.removeListener();
    }

}
