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

import * as _ from 'lodash';
import { ModuleData, ModuleDataParser } from 'orionos-eve-core';
import I18nView from '../source/view/I18nView';

export class ModuleHomeRide extends ModuleData
    implements ModuleDataParser {

    public TAG: string = 'home ModuleHomeRide';

    public static sModuleCode = 'module_ride';

    private silences: Map<string, any> = new Map();

    public constructor() {
        super(ModuleHomeRide.sModuleCode);
    }

    public preLoad = (): void => {
    };
    public endLoad = (): void => {
    };

    public getRideStrLists(): any {
        let homeRide = I18nView.lookup(this.silences);
        console.log(this.TAG, 'getRideStrList: ' + JSON.stringify(homeRide), ' silences ' , JSON.stringify(this.silences));
        if (homeRide) {
            return homeRide.rideList;
        } else {
            return [];
        }
    }

    public getRecommendMode(): any {
        let homeRide = I18nView.lookup(this.silences);
        console.log(this.TAG, 'getRecommendMode: homeRide ' + JSON.stringify(homeRide));
        if (homeRide) {
            return homeRide.recommendMode;
        } else {
            return 0;
        }
    }

    public getSilenceTtsTime(): any {
        let homeRide = I18nView.lookup(this.silences);
        console.log(this.TAG, 'getSilenceTime: homeRide ' + JSON.stringify(homeRide));
        if (homeRide) {
            return homeRide.silenceTime;
        } else {
            //服务端没有配置沉默搭讪时，默认给5秒定时时间
            return 5;
        }
    }

    public loadJson(json: any): Promise<ModuleHomeRide> {
        console.log(this.TAG, 'loadJson:' + JSON.stringify(json));
        return new Promise((resolve, reject): void => {
            try {
                this.silences.clear();
                JSON.parse(json).forEach((item: any) => {
                    this.parseHomeRide(item).then((data: any): void => {
                        console.log(this.TAG,'data ', JSON.stringify(data));
                        resolve(this);
                        this.notifyLoadSuccess();
                    });
                });
            } catch (e) {
                this.Log('error:' + e.toString());
                reject('error');
            }
        });

    }

    public parseHomeRide(json: any): Promise<any> {
        this.Log('loadJson homeRide:' + JSON.stringify(json));
        return new Promise((resolve, reject): void => {
            if (!json) {
                resolve(NaN);
                return;
            }

            try {
                let homeRide = _.cloneDeep(json.home_ride);
                console.log(this.TAG,'homeRide' ,JSON.stringify(homeRide));
                let ride = {
                    recommendMode: _.cloneDeep(homeRide.recommend_mode),
                    silenceTime: homeRide.silence_time,
                    rideList: homeRide.ride_list
                };
                if (ride.silenceTime <= 0) {
                    ride.silenceTime = 5;
                }

                let lang = json.lang;
                if (!lang) {
                    lang = 'zh_CN';
                }
                this.silences.set(lang, ride);
                this.Log('moduleHomeRide:' + JSON.stringify(ride) + '    ' + lang);
                resolve(ride);
            } catch (e) {
                this.Log('error:' + e.toString());
                reject('error');
            }

        });

    }

    public reLoad(): void {
    }

    public getModuleCode(): string {
        return ModuleHomeRide.sModuleCode;
    }
}
