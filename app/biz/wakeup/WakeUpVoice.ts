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

import {BaseVoice,ComponentEvent} from 'orionos-eve-core';
import {WakeUpEvent} from './WakeUpEvent';
import {WakeUpViewModel} from './WakeUpViewModel';
import {wakeUpStore} from '../../model/WakeUpModel';
import { Intent } from '../../base/constant/Intent';
import I18n from '../../source/res/I18n';

export class WakeUpVoice extends BaseVoice {
    private viewModel: WakeUpViewModel;
    private playText: [string, string, string, string, string];

    public constructor(viewModel: WakeUpViewModel) {
        super('WakeUpVoice');
        this.viewModel = viewModel;
        this.viewModel.setVoice(this);
        this.playText = I18n.t('wakeupResponse');
    }

    public speak = (): void => {
        let componentEvent: ComponentEvent = wakeUpStore.getComponentEvent();
        this.play(componentEvent);
    };

    public onListenCallback = (
        intent: string,
        result: any,
        id: any,
        text: any
    ): boolean => {
        console.log(
            'onListenCallback result: WakeUpVoice ',
            intent,
            result,
            'id ',
            id,
            'text ',
            text
        );
        switch (intent) {
            case 'req_speech_wakeup':
                this.viewModel.stopPlayer();
                this.viewModel._voiceTrigger(
                    WakeUpEvent.voiceWakeup,
                    {angle: result},
                    1
                );
                return true;

            case 'stream&events':
            case 'stream&streaming':
                global.globalChat.setIsStreamChat && global.globalChat.setIsStreamChat(false);
                return true;
            case Intent.CHAT_CHAT:
            case Intent.TELL_ME_WHY:
                return true;

            case 'goCharging':
            case 'navigation':
                return false;
            default:
                return false;
        }
        return false;
    };
}
