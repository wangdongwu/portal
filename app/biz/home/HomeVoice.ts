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
    BaseVoice,
    ComponentEvent,
    LocationEstimateUtil,
    Intent,
    speechApi
} from 'orionos-eve-core';
import { HomeViewModel } from './HomeViewModel';
import { homeStore } from '../../model/HomeModel';
import { FeatureConfig } from '../../base/config/FeatureConfig';
import I18n from '../../source/res/I18n';
import { ModeBaseVoice } from '../../mode/ModeBaseVoice';

const TAG = 'Portal_HomeVoice';

export class HomeVoice extends ModeBaseVoice {
    private viewModel: HomeViewModel;
    private locationEstimateUtil: LocationEstimateUtil;

    public constructor(viewModel: HomeViewModel) {
        super('HomeVoice');
        this.viewModel = viewModel;
        this.viewModel.setVoice(this);
        this.locationEstimateUtil = new LocationEstimateUtil();
    }

    public speak = (): void => {
        let componentEvent: ComponentEvent = homeStore.getComponentEvent();
        this.play(componentEvent);
    };

    public onModeListenCallback = (
        intent: string,
        result: any,
        id: any,
        text: any
    ): boolean => {
        // this.viewModel.resetTimeout();避免商场一直收音不退出
        console.log(TAG, ' onListenCallback:: ...2222....:' + String(intent));
        console.log(TAG, ' onListenCallback:: result = ', result);
        switch (intent) {
            case Intent.register_ask:
                this.viewModel && this.viewModel.closeRecommendView();
                this.viewModel.voiceInput(intent, result, {}, {});
                console.log(TAG, 'onListenCallback  result = ', result);
                global.globalChat && global.globalChat.setCloseFloatChatView(true);
                return true;
            case Intent.stop_wakeup:
                this.viewModel && this.viewModel.receiveStopLookEvent();
                return false;
            case Intent.guide:
            case 'leading&go_location':
                this.viewModel && this.viewModel.handleGuideVoice(result);
                return true;
            case Intent.navigation:
                this.viewModel && this.viewModel.handleNavigation(result);
                return true;
            case Intent.chat:
            case Intent.ask_why:
                this.viewModel && this.viewModel.closeRecommendView();
                return !(this.viewModel && this.viewModel.skillViewShowed);
            case Intent.command_confirm:
                return this.viewModel && this.viewModel.onConfirmVoice();
            case Intent.command_cancel:
                if (homeStore.isShowRecommendView()) {
                    speechApi.playText(-1, I18n.t('ok'));
                    this.viewModel && this.viewModel.closeRecommendView();
                    return true;
                }
                return false;
            case 'launcher_2&control':
                console.log(TAG, 'onListenCallback...launcher_2&control....:' + String(intent));
                homeStore.setControlSilent(false);
                homeStore.setControlModalShow(true);
                return true;
            case 'launcher_2&silent_control':
                console.log(TAG, 'onListenCallback...launcher_2&silent_control....:' + String(intent));
                homeStore.setControlSilent(true);
                homeStore.setControlModalShow(true);
                return true;
            case 'other&other':
                return false;
            case Intent.greet_wakeup:
                this.viewModel && this.viewModel.closeRecommendView();
                //打招呼
                homeStore.setRecognizeRetry(false);
                homeStore.setGreeting(true);
                return true;
            case Intent.cruise_start:
                this.viewModel && this.viewModel.handleCruiseVoice();
                return true;
            default:
                this.viewModel && this.viewModel.closeRecommendView();
                return false;

        }
    };
}
