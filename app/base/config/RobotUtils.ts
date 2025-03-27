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
    LocationEstimateUtil
} from 'orionos-eve-core';
import { PositionPolicy } from './PositionPolicy';
import { PersonDuration, ReportUtils } from '../../utils/ReportUtils';
import { RandomPositionPolicy } from './RandomPositionPolicy';
import I18n from '../../source/res/I18n';

export class RobotUtils {

    private static sInstance: RobotUtils = new RobotUtils();
    public TAG: string = 'RobotUtils';
    private placePolicy: PositionPolicy;
    private locationEstimateUtil: any;
    private placeList: string[] = [];
    private isWaked = false;

    /**
     * 小动作播放audio时间
     */
    private mTrickSoundsTime: number;

    private constructor() {
        this.locationEstimateUtil = new LocationEstimateUtil();
        this.placeList = [];
        this.placePolicy = new RandomPositionPolicy();
        this.isWaked = false;
        PersonDuration.clear();
        console.log(this.TAG, Date.now());
        this.mTrickSoundsTime = Date.now();
    }

    public static getInstance(): RobotUtils {
        return this.sInstance;
    }

    public initData() {
        console.log(this.TAG, 'initData');
        return this.getLocalLocationList();
    }


    private getLocalLocationList() {
        if (!this.locationEstimateUtil) {
            this.locationEstimateUtil = new LocationEstimateUtil();
        }
        this.placeList = [];

        return new Promise((resolve, reject) => {
            this.locationEstimateUtil.getPlaceList().then((list: any): void => {
                let allPlace = [];
                for (let index in list) {
                    let name = list[index]['name'];
                    if (name !== I18n.t('rechargePoint') && name !== I18n.t('chargingPile')) {
                        allPlace.push(name);
                    }
                }
                this.placeList = allPlace;
                this.updatePlaceData();

                resolve();
            }).catch((error: any) => {
                resolve();
            });
        });
    }

    private updatePlaceData = (): void => {
        if (!this.placePolicy) {
            this.placePolicy = new RandomPositionPolicy();
        }
        if (this.placeList && this.placeList.length > 0) {
            this.placePolicy.setMaxPosition(this.placeList.length - 1);
        } else {
            this.placePolicy.setMaxPosition(0);
        }
    };

    public getRandomPlaceInfo = (): string => {
        if (this.placeList && this.placeList.length > 0) {
            let index = this.placePolicy.getPosition();
            if (index < this.placeList.length) {
                return this.placeList[index];
            } else {
                this.placePolicy.setMaxPosition(this.placeList.length - 1);
                return this.placeList[0];
            }
        } else {
            return I18n.t('receptionPoint');
        }
    };

    public readyForStartWakeup = (): void => {
        console.log('RobotUtils', 'ready for start wakeup:' + this.isWaked);
        if (!this.isWaked) {
            this.isWaked = true;
            PersonDuration.startTime = Date.now();
        }
    };

    /**
     * 上报机器人唤醒任务时长
     */
    public reportWakeupDuration = (): void => {
        console.log('RobotUtils', 'reportWakeupDuration:' + this.isWaked);
        if (this.isWaked) {
            if (PersonDuration && PersonDuration.startTime && PersonDuration.startTime > 0) {
                PersonDuration.log();
                ReportUtils.reportWakeUpDuration(
                    PersonDuration.startTime,
                    PersonDuration.personId,
                    PersonDuration.userName,
                    PersonDuration.gender,
                    PersonDuration.age,
                    (Date.now() - 5000)
                );
            }
            PersonDuration.clear();
            this.isWaked = false;
        }
    };

    /*
     * 过滤掉拼音 eg:(chao2)
     * @param tempText
     * @return
     */
    public filterText = (tempText: string): string => {
        if (!tempText || tempText.length <= 0) {
            return '';
        }
        let resultString = tempText.replace(/(\([a-z]+[0-9]\))/g, '');
        console.log(this.TAG, 'filterText (a-z)+(0-9) ', resultString);
        resultString = resultString.replace(/(\([a-z]+\))/g, '');
        console.log(this.TAG, 'filterText (a-z) ', resultString);
        return resultString;
    };

    public isTrickNeedPlaySounds = (): boolean => {
        if (this.mTrickSoundsTime < 0) {
            this.mTrickSoundsTime = Date.now();
            return false;
        }

        if ((Date.now() - this.mTrickSoundsTime) < 1000 * 60 * 10) {
            console.log(this.TAG, 'isTrickNeedPlaySounds left time:', (Date.now() - this.mTrickSoundsTime));
            return false;
        }
        var hour = new Date().getHours();
        console.log(this.TAG, I18n.t('currentHour'), hour);

        if (hour >= 21 || hour < 7) {
            return false;
        }
        this.mTrickSoundsTime = Date.now();
        return true;
    };

}
