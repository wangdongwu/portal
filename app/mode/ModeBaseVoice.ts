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

import { ToastAndroid } from 'react-native'; 
import { BaseVoice, speechApi } from 'orionos-eve-core';
import { modeStore } from './ModeStore';
import I18n from '../source/res/I18n';
import { ModeIntent } from './ModeIntent';
import { ModeManager } from './ModeManager';

const TAG = 'ModeBaseVoice';

/**
 * 交互模式Voice类，进行统一拦截处理
 */
export abstract class ModeBaseVoice extends BaseVoice {


    public speak = (): void => {
    };


    public onListenCallback = (
        intent: string,
        result: any,
        id: any,
        text: any
    ): boolean => {

        console.log(TAG,'intent：' +  String(intent) +  ' result:' + JSON.stringify(result));
        console.log(TAG,'mode: ' + modeStore.interActMode);
        console.log(TAG,'shutUpState: ' + modeStore.inShutUpState);
        console.log(TAG,'isSupportAskFreeMode: ' + ModeManager.getInstance().isSupportAskFreeMode());

        if(ModeManager.getInstance().isSupportAskFreeMode()){   
            console.log(TAG,'SupportAskFreeMode, enter interceptProcess');
            if(modeStore.isInAskFreeMode()&&modeStore.isInShutUpState()){

                console.log(TAG,'process InShutUpState');   
                switch(intent){
                    case ModeIntent.MICROPHONE_OPEN:
                        //语音指令，退出别说话了状态
                        console.log(TAG,'voice signOutShutUpState ');
                        ModeManager.getInstance().signOutShutUpState();
                        this.speakOK();
                        return true;    
                    case ModeIntent.SPEECH_WAKEUP:
                        //唤醒词,退出别说话了状态
                        console.log(TAG,'speech wakeUp signOutShutUpState ');
                        ModeManager.getInstance().signOutShutUpState();
                        return true;
                    case ModeIntent.MICROPHONE_CLOSE:
                        //语音指令，别说话了处理
                        let tip = I18n.t('iAmInShutUpState');
                        ToastAndroid.showWithGravity(tip, ToastAndroid.SHORT, ToastAndroid.CENTER);
                        return true;
                }
    
                console.log(TAG,'query type: ' + result.queryType);
                if(result.queryType === 1){
    
                    console.log(TAG,'speak query  block');
                    //在askfree模式的别说话了状态，语音query进行拦截
                    if(intent !== ModeIntent.OTHER){
                        let tip = I18n.t('clickRobotToSay');
                        ToastAndroid.showWithGravity(tip, ToastAndroid.SHORT, ToastAndroid.CENTER);
                    }
                    return true;
                
                }else{
                    console.log(TAG,'click query donot block');
                }
            }
    
            //非别说话了状态，进入别说话了拦截状态
            if(intent === ModeIntent.MICROPHONE_CLOSE){
                if(modeStore.isInAskFreeMode()&&modeStore.isNotInShutUpState()){
                    console.log(TAG,'voice enterShutUpState ');
                    ModeManager.getInstance().enterShutUpState();
                    this.speakOK();
                    return true;
                }
            }
        
            //非别说话了状态，打开麦克风指令处理
            if(intent === ModeIntent.MICROPHONE_OPEN){
                if(modeStore.isInAskFreeMode()&&modeStore.isNotInShutUpState()){
                    console.log(TAG,'MICROPHONE_OPEN NotInShutUpState');
                    speechApi.playText(-1, I18n.t('iAmInListeningState'));
                    return true;
                }
            }    

        } else{
            console.log(TAG,'donot SupportAskFreeMode, enter normalProcess');
        }

        console.log(TAG,'enter normal onListenCallback ');
        if (this.onModeListenCallback) {
            return this.onModeListenCallback(intent, result, id, text);
        } else {
            throw new Error(
                `${this.constructor.name} ModeBaseVoice must make sure onModeListenCallback function is implemented`
            );
        }

    };


    private speakOK(): void {
        speechApi.playText(-1, I18n.t('ok'));
    }


    /**
     * mode listen callback
     * @param intent voice cmd type
     * @param result data of json object
     * @param id request id
     * @param text voice content
     */
    abstract onModeListenCallback(
        intent: string,
        result: any,
        id: number,
        text: string
    ): boolean;


}
