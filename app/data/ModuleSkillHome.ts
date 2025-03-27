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
    ModuleData,
    ModuleDataParser
} from 'orionos-eve-core';

import * as _ from 'lodash';
import I18nView from '../source/view/I18nView';

export class ModuleSkillHome extends ModuleData implements ModuleDataParser {
    private templateInfos: Map<string, any>;
    private allSkills: Map<string, any>;
    private allQueries: Map<string, any>;
    public static readonly sModuleCode: string = 'module_skill_home';
    public TAG: string = 'ModuleSkillHome';

    public constructor() {
        super(ModuleSkillHome.sModuleCode);
        this.allSkills = new Map();
        this.allQueries = new Map();
        this.templateInfos = new Map();
    }

    public preLoad = (): void => {
    };
    public endLoad = (): void => {
    };

    public getQueries(): any {
        let queries = I18nView.lookup(this.allQueries);
        console.log(this.TAG, 'getQueries:' + JSON.stringify(queries));
        return queries;
    }

    public getSkills(): any {
        let skills = I18nView.lookup(this.allSkills);
        console.log(this.TAG, 'getSkills:' + JSON.stringify(skills));
        return skills;
    }

    public getTemplateInfo(): any {
        let tempInfo = I18nView.lookup(this.templateInfos);
        console.log(this.TAG, 'getTemplateInfo:' + JSON.stringify(tempInfo));
        return tempInfo;
    }

    public loadJson(json: any): Promise<ModuleSkillHome> {
        return new Promise((resolve, reject): void => {
            try {
                // if (typeof json == 'string') {
                //     this.jsonData = JSON.parse(json)[0];
                // } else {
                //     this.jsonData = json[0];
                // }
                console.log('LanguageScreen load data ');
                this.templateInfos.clear();
                this.allQueries.clear();
                this.allSkills.clear();

                JSON.parse(json).forEach((value: any, index: number): void => {
                    console.log(this.TAG, ' ********* ' + JSON.stringify(value));
                    //parseTemplateInfo
                    if (!value.lang) {
                        value.lang = 'zh_CN';
                    }
                    this.parseTemplateInfo(value).then(
                        (json: any): void => {
                            this.parseQueries(json);
                            this.parseSkills(json).then(
                                (data: any): void => {
                                    resolve(this);
                                    this.notifyLoadSuccess();
                                }
                            );
                        }
                    );

                });
            } catch (e) {
                console.log(this.TAG, 'error:' + e.toString());
                reject('error');
            }
        });
    }

    public parseTemplateInfo(json: any): Promise<any> {
        return new Promise((resolve, reject): void => {
            //console.log(this.TAG, 'parseTemplateInfo001')
            if (!json) {
                resolve(NaN);
                return;
            }
            let templateInfo = _.cloneDeep(json.templateInfo);
            //console.log(this.TAG, 'parseTemplateInfo002')
            //console.log(this.TAG, JSON.stringify(json.templateInfo))
            if (templateInfo.titleBarType === 'Image') {
                this.coverFilePath(templateInfo.titleBarContent).then((value: any): void => {
                    templateInfo.titleBarContent = value.path;
                    this.templateInfos.set(json.lang, templateInfo);
                    resolve(json);
                }).catch((reason: any): void => {
                });
            }
            this.coverFilePath(templateInfo.background)
                .then((value: any): void => {
                    templateInfo.background = value.path;
                    // console.log(this.TAG, 'parseTemplateInfo')
                    // console.log(this.TAG, JSON.stringify(this.templateInfo))
                    this.templateInfos.set(json.lang, templateInfo);
                    resolve(json);
                })
                .catch((reason: any): void => {
                });

            if (templateInfo.faceBackground) {
                this.coverFilePath(templateInfo.faceBackground)
                    .then((value: any): void => {
                        templateInfo.faceBackground = value.path;
                        this.templateInfos.set(json.lang, templateInfo);
                        resolve(json);
                    })
                    .catch((reason: any): void => {
                    });
            }

        });
    }

    public parseSkills(json: any): Promise<any> {
        return new Promise((resolve, reject): void => {
            if (!json) {
                resolve([]);
                return;
            }
            let skills = _.cloneDeep(json.skills);
            if (!skills) {
                resolve([]);
                return;
            }
            skills.forEach((value: any, index: number): void => {
                let icon = value.icon;
                this.coverFilePath(icon).then((data: any): void => {
                    value.icon = data.path;
                    // console.log(this.TAG, 'parseSkills:'+value.icon)
                    if (index == skills.length - 1) {
                        // console.log(this.TAG, 'parseSkills')
                        // console.log(this.TAG, JSON.stringify(this.skills))
                        this.allSkills.set(json.lang, skills);
                        resolve(skills);
                    }
                });
            });
        });
    }

    public parseQueries(json: any): void {
        if (json) {
            let queries = _.cloneDeep(json.queries);

            this.allQueries.set(json.lang, queries);
            console.log(this.TAG, JSON.stringify(queries));
        }
    }

    public reLoad(): void {
    }

    public getModuleCode(): string {
        return ModuleSkillHome.sModuleCode;
    }
}
