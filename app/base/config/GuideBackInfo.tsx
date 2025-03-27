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

const TAG = "GuideBackInfo";
export class GuideBackInfo {

    public static readonly GUIDE_BACK_DEFAULT_DELAY_TIME = 15000;

    public static guideBackPlace: string;
    public static guideBackDelayTime: number = GuideBackInfo.GUIDE_BACK_DEFAULT_DELAY_TIME;
    public static supportGoBack: boolean = true;

    public static initGuideBackData(callback: any) {
        AsyncStorage.getItem('guideBackPlace').then((placeName: any) => {
            console.log(TAG, "initGuideBackData: placeName: " + placeName);
            if (placeName) {
                this.guideBackPlace = placeName;
                AsyncStorage.getItem('guideBackDelayTime').then((delay: any) => {
                    console.log(TAG, "initGuideBackData: delay: " + delay);
                    if (delay) {
                        this.guideBackDelayTime = parseInt(delay);
                        callback(placeName, this.guideBackDelayTime);
                    }
                });
            }
        });

        AsyncStorage.getItem('supportGoBack').then((result: any) => {
            console.log(TAG, "supportGoBack: " + result);
            this.supportGoBack = typeof result !== 'undefined' && result !== '0';
        });
    }

    public static getGuideBackDelayTime(): number {
        return this.guideBackDelayTime;
    }

    public static getGuideBackPlace(): string {
        return this.guideBackPlace;
    }

    public static isSupportGoBack(): boolean {
        return this.supportGoBack;
    }

    public static resetGuideBackInfo(): void {
        this.guideBackPlace = '';
        this.setGuideBackPlace(this.guideBackPlace);
        this.guideBackDelayTime = GuideBackInfo.GUIDE_BACK_DEFAULT_DELAY_TIME;
        this.setGuideBackDelayTime(this.guideBackDelayTime);
    }

    public static setGuideBackPlace(guideBackPlace: string) {
        AsyncStorage.setItem('guideBackPlace', guideBackPlace);
    }

    public static setGuideBackDelayTime(guideBackDelayTime: number) {
        if (guideBackDelayTime < 0) {
            return;
        }
        AsyncStorage.setItem('guideBackDelayTime', guideBackDelayTime.toString());
    }
}

