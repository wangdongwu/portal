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
    ForwardComponent,
    ForwardParam,
    HeadTurnMode,
    HeadTurnParam,
    NavigationParam,
    triggerManager,
    RecoverPositiveParam,
    PersonAppearComponent,
    PersonAppearParam,
    BaseComponentProps,
    SpeakInfo
} from 'orionos-eve-core';
import React from 'react';
import { observer } from 'mobx-react';
import { preWakeUpStore } from './PreWakeUpModel';
import { PreWakeUpVoice } from './PreWakeUpVoice';
import { PreWakeUpViewModel } from './PreWakeUpViewModel';
import { PreWakeUpTrigger } from './PreWakeUpTrigger';
import { FeatureConfig } from '../../base/config/FeatureConfig';
import I18n from '../../source/res/I18n';

triggerManager.addTrigger(new PreWakeUpTrigger());

export interface PreWakeUpProps extends BaseComponentProps {
    setActions: (wakeUpAction: PreWakeUpViewModel) => void;
    triggerList: SpeakInfo[];
}

@observer
export class PreWakeUpProvider extends BaseComponent<PreWakeUpProps, PreWakeUpViewModel, PreWakeUpVoice> {
    public static navigationOptions = {
        header: (): null => null
    };

    private recoverPositiveParam: RecoverPositiveParam;
    private headTurnParam: HeadTurnParam;
    private forwardParams: ForwardParam;
    private navigationParam: NavigationParam;
    private personAppearParam: PersonAppearParam;
    private preWakeupViewModel: PreWakeUpViewModel;
    private preWakeUpVoice: PreWakeUpVoice;

    public constructor(props: PreWakeUpProps) {
        super(props, false);
        console.log("FromMini","PreWakeUpProvider init");
        this.preWakeupViewModel = new PreWakeUpViewModel();
        this.preWakeUpVoice = new PreWakeUpVoice(this.preWakeupViewModel);
        this.preWakeUpVoice.setSpeakInfos(props.triggerList);
        this.setVoice(this.preWakeUpVoice);
        this.setViewModel(this.preWakeupViewModel);
        props.setActions(this.preWakeupViewModel);
        this.recoverPositiveParam = new RecoverPositiveParam(I18n.t('receptionPoint'));
        this.headTurnParam = new HeadTurnParam(
            HeadTurnMode.absolute,
            0,
            60,
            HeadTurnMode.absolute,
            70,
            60
        );

        this.forwardParams = new ForwardParam(
            0.5,
            Number.parseFloat(FeatureConfig.getGreetLinearSpeed()),
            Number.parseFloat(FeatureConfig.getGreetAngularSpeed()),
            10 * 1000);

        this.navigationParam = new NavigationParam(
            '接待点',
            0.5,
            30000,
            5000,
            1000,
            4
        );

        this.personAppearParam = new PersonAppearParam(
            undefined,
            undefined,
            1.3,
            45,
            true,
            20 * 1000,
            false,
            FeatureConfig.isAutoCollectFace(),
            true,
            2000,
            15 * 1000
        );
    }

    public componentDidMount(): void {
        super.componentDidMount();
    }

    public render(): React.ReactNode {

        return (
            <>
                {preWakeUpStore && preWakeUpStore.isWaitWakeUp() ? (
                    <PersonAppearComponent
                        param={this.personAppearParam}
                        onStatusUpdate={this.viewModel && this.viewModel.onStatusUpdate}
                        onFinish={this.viewModel && this.viewModel.onFinish}
                    />
                ) : null}

                {preWakeUpStore && preWakeUpStore.isForWard() ? (
                    <ForwardComponent
                        param={this.forwardParams}
                        onFinish={this.preWakeupViewModel.onForwardFinish}
                    />
                ) : null}
            </>
        );
    }
}
