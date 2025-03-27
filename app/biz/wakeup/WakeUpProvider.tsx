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
    BaseComponent,
    BaseComponentProps,
    EMOJI_TYPE,
    NavigationBackComponent,
    NavigationBackParam,
    Reports,
    TrickComponent,
    triggerManager,
    WakeupAndPreWakeupStartCheckComponent,
    WakeupAndPreWakeupStartCheckParam,
    speechApi
} from 'orionos-eve-core';
import React from 'react';
import { observer } from 'mobx-react';
import { wakeUpStore } from '../../model/WakeUpModel';
import { WakeUpVoice } from './WakeUpVoice';
import { WakeUpViewModel } from './WakeUpViewModel';
import { WakeUpTrigger } from './WakeUpTrigger';
import { HEAD_BLINK, HEAD_SLEEP, HEAD_SONG, TrickGroupBean } from './TrickGroupBean';
import { FeatureConfig } from '../../base/config/FeatureConfig';
import { RobotUtils } from '../../base/config/RobotUtils';
import { RobotInfo } from '../../base/config/RobotInfo';
import I18n from '../../source/res/I18n';

triggerManager.addTrigger(new WakeUpTrigger());

export interface WakeUpProps extends BaseComponentProps {
    setActions: (wakeUpAction: WakeUpViewModel) => void;
}

@observer
export class WakeUpProvider extends BaseComponent<WakeUpProps, WakeUpViewModel, WakeUpVoice> {

    private TAG: string = 'WakeUpProvider';

    public static navigationOptions = {
        header: (): null => null
    };

    private navigationParam: NavigationBackParam;
    private wakeupParam: WakeupAndPreWakeupStartCheckParam;
    //private time: number = 1000 * 30;
    private wakeupViewModel: WakeUpViewModel;
    private wakeUpVoice: WakeUpVoice;
    private mTrickArray: TrickGroupBean[] = [
        new TrickGroupBean(
            HEAD_BLINK,
            EMOJI_TYPE.LOOK_AROUND,
            undefined
        ),
        new TrickGroupBean(
            HEAD_SONG,
            EMOJI_TYPE.SONG,
            undefined
        ),
        new TrickGroupBean(
            HEAD_SLEEP,
            EMOJI_TYPE.SLEEP,
            undefined
        )
    ];

    public constructor(props: WakeUpProps) {
        super(props, false);

        this.wakeupViewModel = new WakeUpViewModel();
        this.wakeUpVoice = new WakeUpVoice(this.wakeupViewModel);
        this.setVoice(this.wakeUpVoice);
        this.setViewModel(this.wakeupViewModel);
        props.setActions(this.wakeupViewModel);

        this.navigationParam = new NavigationBackParam(
            I18n.t('receptionPoint'),
            0,
            0,
            0,
            0,
            0,
            false,
            0,
            Number.parseFloat(FeatureConfig.getNavLinearSpeedStr()),
            Number.parseFloat(FeatureConfig.getNavAngularSpeedStr()));

        this.wakeupParam = new WakeupAndPreWakeupStartCheckParam(
            true,
            this.wakeupViewModel.getDistance(),
            1.3,
            45,
            true,
            undefined,
            true,
            5 * 1000,
            undefined,
            false,
            FeatureConfig.isAutoCollectFace()
        );
    }

    public componentDidMount(): void {
        super.componentDidMount();
        speechApi.setRecognizeMode(false);
        //生成ID号
        Reports.generateWakeupID();
        console.log('WakeUpViewModel',"进入唤醒页大眼睛")
    }

    public render(): React.ReactNode {
        console.log('WakeUpViewModel', ' render ', JSON.stringify(this.mTrickArray));
        let trickGroup = this.mTrickArray[this.getRandomInt(3)];
        return (
            <>
                {this.wakeupViewModel && this.wakeupViewModel.updateEmojiAndHomeBGImage()}
                <WakeupAndPreWakeupStartCheckComponent
                    param={this.wakeupParam}
                    onStatusUpdate={this.viewModel && this.viewModel.onStatusUpdate}
                    onFinish={this.viewModel && this.viewModel.onFinish}
                />

                {wakeUpStore && wakeUpStore.isGoBack() && !RobotInfo.isCharging ? (
                    <NavigationBackComponent
                        param={this.navigationParam}
                        onFinish={this.wakeupViewModel.navigationFinish}
                        onStatusUpdate={this.wakeupViewModel.navigationOnstatusUpdate}
                    />
                ) : null}

                {wakeUpStore && wakeUpStore.isTurnHeadGroup() && !wakeUpStore.isReturn() ? (
                    <TrickComponent
                        headMotion={trickGroup.headType}
                        getTrickStartText={this.getTrickStartText}
                        emojiPlayType={trickGroup.emojiType}
                        emojiPlayContents={trickGroup.emojiContent}
                        onFinish={this.viewModel && this.viewModel.onHeadTurnGroupFinish}
                    />
                ) : null}
            </>
        );
    }

    public getRandomInt(max: number): number {
        return Math.floor(Math.random() * Math.floor(max));
    }

    private getTrickStartText = (): string => {
        if (!RobotUtils.getInstance().isTrickNeedPlaySounds()) {
            return '';
        }
        let trickDefaultTts = I18n.t('trickDefaultTts');
        console.log(this.TAG, 'trickDefaultTts ', trickDefaultTts);
        return trickDefaultTts[this.getRandomInt(trickDefaultTts.length - 1)];
    };

    protected onSuspend = (param?: any) => {
        console.log('WakeUpViewModel', 'onSuspend: reset wakeUpStore');
        wakeUpStore.setIsGoBack(false);
    }

}
