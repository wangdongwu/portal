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
import { GoBackViewModel } from './GoBackViewModel';
import { Intent } from '../../base/constant/Intent';
import { GuideBackInfo } from './../../base/config/GuideBackInfo';
import { GoBackExitType } from './GoBackEvent';
import I18n from '../../source/res/I18n';

const TAG = 'Portal_GoBackVoice';
export class GoBackVoice extends BaseVoice {

    private vm: GoBackViewModel;

    public constructor(viewModel: GoBackViewModel) {
        super('GoBackVoice');
        this.vm = viewModel;
    }

    public speak = (): void => {
    };

    public onListenCallback(intent: string, result: any, id: number, text: string): boolean {
        console.log(TAG, ' onListenCallback:: intent=' + intent + ' result=' + result + ' id=' + id + ' text=' + text);
        if (GuideBackInfo.getGuideBackPlace()) {
            let supportGoBack = GuideBackInfo.isSupportGoBack();
            if (!supportGoBack) {
                let textTips = I18n.t('goBackTipsPrefix') + GuideBackInfo.getGuideBackPlace() + I18n.t('goBackTipsSuffix');
                speechApi.playText(-1, textTips)
                ToastAndroid.showWithGravity(textTips, ToastAndroid.LONG, ToastAndroid.CENTER);
                return false;
            }
        }

        switch (intent) {
            case Intent.SPEECH_WAKEUP:
                this.vm.exitGoBack(GoBackExitType.VIOCE);
                return true;
            case Intent.STOP:
            case 'cafe_meal&cancel':
                this.vm.exitGoBack(GoBackExitType.VIOCE);
                return true;
            default:
        }
        return false;
    }


}
