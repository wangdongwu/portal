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
import {
    ModuleData,
    ModuleDataParser
} from 'orionos-eve-core';
import I18nView from '../source/view/I18nView';

export class ModuleRemoteGreet extends ModuleData implements ModuleDataParser {

    public TAG: string = 'ModuleRemoteGreet';
    private static readonly sMin_Distance: number = 2;
    public static readonly sDefault_Distance: number = 3;
    public static readonly sModuleCode: string = 'module_remote_greet';

    private data: Map<string, any>;

    public constructor() {
        super(ModuleRemoteGreet.sModuleCode);
        this.data = new Map();
    }

    public getContentList(): any {
        let greetInfo = I18nView.lookup(this.data);
        console.log(this.TAG, 'getContentList:' + JSON.stringify(greetInfo.contentList));
        return greetInfo.contentList;
    }

    public getNeedMove(): boolean {
        let greetInfo = I18nView.lookup(this.data);
        console.log(this.TAG, 'getNeedMove:' + JSON.stringify(greetInfo.needMove));
        return greetInfo.needMove;
    }

    public getDistance(): number {
        let greetInfo = I18nView.lookup(this.data);
        console.log(this.TAG, 'getDistance:' + JSON.stringify(greetInfo.distance));
        if (greetInfo.distance < ModuleRemoteGreet.sMin_Distance) {
            return ModuleRemoteGreet.sDefault_Distance;
        }
        return greetInfo.distance;
    }

    public preLoad = (): void => {
    };
    public endLoad = (): void => {
    };

    public loadJson(json: any): Promise<ModuleRemoteGreet> {
        return new Promise((resolve, reject): void => {
            try {
                this.Log('loadJson:' + JSON.stringify(json));
                this.data.clear();

                JSON.parse(json).forEach((item: any) => {
                    console.log('ModuleRemoteGreet', 'data : ' + JSON.stringify(item));
                    // 过滤无效数据
                    if(Object.keys(item).length === 0) {
                        return;
                    }

                    let greetInfo = {
                        contentList: _.cloneDeep(item.content_list),
                        needMove: item.need_move === 1,
                        distance: item.distance
                    };
                    if (item.lang) {
                        this.data.set(item.lang, greetInfo);
                    }
                    console.log('ModuleRemoteGreet', 'item.lang : ' + item.lang + ' greetInfo: ' + JSON.stringify(greetInfo));
                });
                resolve(this);
            } catch (e) {
                reject();
                this.Log(e.toString());
            }
        });
    }

    public reLoad(): void {
        //super.reLoad();
    }

    public getModuleCode(): string {
        return ModuleRemoteGreet.sModuleCode;
    }

}
