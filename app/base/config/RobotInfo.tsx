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

import { RobotApi, SettingsUtil, SettingConst, CommandListener } from 'orionos-eve-core';
import { observable } from 'mobx';
import { AsyncStorage, DeviceEventEmitter } from 'react-native';
import I18n from '../../source/res/I18n';
import { RobotUtils } from './RobotUtils';
import { homeRideModel } from '../../model/HomeRideModel';
import { SilenceManager } from '../../model/SilenceManager';

const TAG = 'RobotInfo';

export class RobotInfo {

    public static readonly LANGUAGE = 'language';

    /**
     * 本地支持的语言列表
     */
    private static languageData = new Map();

    @observable private static charging = false;

    @observable private static _language = 'zh_CN';

    /**
     * 当前可支持的语言列表
     */
    @observable private static supportLanguageList = [];

    /**
     * 主语言
     */
    private static mainLanguage: string;

    /**
     * 是否正在充电
     */
    public static get isCharging(): boolean {
        if (global.robotStatus) {
            return global.robotStatus.isCharging();
        }
        return this.charging;
    }

    public static get supportLanguages() {
        return this.supportLanguageList;
        // return ['zh_CN', 'en_US', 'jp','fr'];
    }

    public static get languageInfo() {
        return this.languageData.get(this.language);
    }

    public static get language(): string {
        return this._language;
    }

    public static set language(value: string) {
        console.log(TAG, 'Set language : ' + value);
        this._language = value;
        RobotApi.setLanguage(value);
        SilenceManager.getInstance().reset();
        RobotUtils.getInstance().initData();

        I18n.locale = value.replace('_', '-');
        AsyncStorage.setItem(this.LANGUAGE, I18n.locale);

        homeRideModel.reLoad();
        SilenceManager.getInstance().initData();
        DeviceEventEmitter.emit('languageChange', I18n.locale);
    }

    public static resetLanguage() {
        console.log(TAG, 'Reset language to main language : ' + this.mainLanguage + ' , current language : ' + this._language);
        if (typeof this.mainLanguage != 'undefined'
            && this._language != this.mainLanguage) {
            RobotInfo.language = this.mainLanguage;
        }
    }

    /**
     * 加载当前语言
     */
    private static loadLanguage() {
        let result;
        if (this.supportLanguageList.length > 0) {
            result = this.supportLanguageList[0].code;
        } else {
            result = this.language;
        }

        RobotInfo.mainLanguage = result;
        RobotInfo.language = result;
    }

    /**
     * 从云端获取当前企业支持的语言列表
     */
    private static loadSupportLanguages() {

        let commandListener = new CommandListener();
        commandListener.addListener(CommandListener.EVENT_RESULT, (result: any): void => {
            let data;

            try {
                data = JSON.parse(result.message).data;
            } catch (e) {
                console.log(TAG, 'Json parse error : ' + result.message);
            }

            if (data === undefined) {
                console.log(TAG, 'loadSupportLanguages data undefined !!!');
                return;
            }
            let value = data.items;
            if (value === undefined) {
                console.log(TAG, 'loadSupportLanguages items undefined !!!');
                return;
            }
            console.log(TAG, 'Get language list : result=' + JSON.stringify(value));
            this.supportLanguageList = [];
            value.forEach((item: any) => {
                if (this.languageData.has(item.lang_code)) {
                    let lang = this.languageData.get(item.lang_code);
                    lang.code = item.lang_code;
                    this.supportLanguageList.push(lang);
                } else {
                    console.log(TAG, 'Not support language : ' + item.lang_code);
                }

                this.loadLanguage();
            });
            commandListener.removeListener();
        });
        RobotApi.getLanguageList(commandListener.getId());
    }

    //筛选本地支持的语言
    public static filterSupportedLangList = (list: object[]) =>{
        // this.languageData.set('zh_CN',{
        //     name: '简体中文',
        // });

        // this.languageData.set('en_US',{
        //     name: 'English',
        // });

        // this.languageData.set('zh_GD',{
        //     name: '粤语',
        // });

        // this.languageData.set('en_GB',{
        //     name: 'English (United Kingdom)',
        // });

        // this.languageData.set('zh_TW',{
        //     name: '繁体中文',
        // });
        let newLangList: any = list;
        console.log("filterSupportedLangList==",list,this.languageData)
        // list.forEach((item: any) => {
        //     if (this.languageData.has(item.lang_code)) {
        //         let lang = this.languageData.get(item.lang_code);
        //         lang.code = item.lang_code;
        //         newLangList.push(lang);
        //     } else {
        //         console.log(TAG, 'filterSupportedLangListNot support language : ' + item.lang_code);
        //     }
        // });
        return newLangList
    }

    public static load() {
        RobotInfo.language = I18n.locale.replace('-', '_');
    }

}

