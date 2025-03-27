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

import { DeviceEventEmitter,ToastAndroid } from 'react-native';
import { modeStore } from './ModeStore';
import I18n from '../source/res/I18n';

const TAG = 'ModeManager';

export class ModeManager {

    private static sInstance: ModeManager = new ModeManager();
    public countDownTimer: any;
    private curShutUpTime: number;
    private listener: any;
    public static readonly GLOBAL_OPEN_MICROPHONE = 'GLOBAL_Open_MicroPhone';
    public static readonly GLOBAL_CLOSE_MICROPHONE = 'GLOBAL_Close_MicroPhone';

    private constructor() {
    }

    public static getInstance(): ModeManager {
        return this.sInstance;
    }

    public init(): void {
    }


    private _registerClickListener(): void {
        this.listener = DeviceEventEmitter.addListener(
            ModeManager.GLOBAL_OPEN_MICROPHONE,
            (e): void => {

                console.log(TAG,"receive Event GLOBAL_Open_MicroPhone" + e);
                this.signOutShutUpState();
                this.showMicroPhoneOpenTip();
            });    
    }

    private _removeClickListener(): void {
        if(this.listener){
            this.listener.remove();
        }
    }


    /**
     * 进入别说话了状态
     */
    public enterShutUpState(): void {
        
        console.log(TAG,'enterShutUpState');

        modeStore.setInShutUpState(true);
        global.globalMode&&global.globalMode.setCannotSpeakMode(true);
        this.countDownTimer && clearInterval(this.countDownTimer);
        let curShutUpTime = modeStore.getShutUpTIme();
        this.countDownTimer = setInterval((): void => {
            
            //具体操作
            curShutUpTime = curShutUpTime-1;
            console.log(TAG, 'inShutUpState curTime: ' + curShutUpTime);
            
            if(curShutUpTime > 0){
                //倒计时减一
                global.globalMode&&global.globalMode.setCountDownTime(curShutUpTime);
            
            }else{
                //时间到，退出别说话了状态
                this.signOutShutUpState();
                this.showMicroPhoneOpenTip();    
            }
        
        }, 1000);

        this._registerClickListener();
        this._sendMicroPhoneCloseMsg();
    }

    /**
     * 退出别说话了状态
     */
    public signOutShutUpState(): void {

        console.log(TAG,'signOutShutUpState');
        
        //清除计时器
        this.countDownTimer && clearInterval(this.countDownTimer);

        //重置状态
        modeStore.setInShutUpState(false);
        this.resetGlobalModeData();

        this._removeClickListener();

    }

    /**
     * 重置全局交互模式数据
     */
    public resetGlobalModeData(): void {

        global.globalMode&&global.globalMode.setCannotSpeakMode(false);
        global.globalMode&&global.globalMode.setCountDownTime(modeStore.getShutUpTIme());

    }

    /**
     * 显示麦克风打开Toast
     */
    private showMicroPhoneOpenTip(): void {
        let tip = I18n.t('microPhoneOpenTip');
        ToastAndroid.showWithGravity(tip, ToastAndroid.SHORT, ToastAndroid.CENTER);
    }

    /**
     * 发送麦克风关闭消息
     */
    private _sendMicroPhoneCloseMsg(): void {
        console.log(TAG,'sendMicroPhoneCloseMsg');
        DeviceEventEmitter.emit(
            ModeManager.GLOBAL_CLOSE_MICROPHONE,
            { type: 'close_microPhone'}
        );

    }

    /**
     * 判断workflow是否支持askfree模式
     */
    public isSupportAskFreeMode(): boolean {

        if(global.supportModel&& (typeof global.supportModel.isSupportAskFreeMode === "function")){
            return global.supportModel.isSupportAskFreeMode();
        }else{
            return false;
        }

    }

}