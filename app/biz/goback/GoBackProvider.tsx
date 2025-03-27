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

import React from 'react';
import {
    BaseComponentProps,
    BaseComponent,
    NavigationComponent,
    NavigationParam,
    WakeupAndPreWakeupStartCheckComponent,
    WakeupAndPreWakeupStartCheckParam,
    triggerManager,
    CollideListener,
    RobotApi
} from 'orionos-eve-core';
import { observer } from 'mobx-react';
import { GoBackViewModel } from './GoBackViewModel';
import { GoBackVoice } from './GoBackVoice';
import { NavigationView } from './NavigationView';
import { GoBackModel } from './GoBackModel';
import { FeatureConfig } from '../../base/config/FeatureConfig';
import { GoBackTrigger } from './GoBackTrigger';
import { GuideBackInfo } from '../../base/config/GuideBackInfo';
import { navigationModel } from '../navigation/NavigationModel';
import { NavErrorView } from '../navigation/NavErrorView';
import { CollideManager } from '../manager/CollideManager';

const TAG = 'GoBackProvider';


triggerManager.addTrigger(new GoBackTrigger());

@observer
export class GoBackProvider<Props extends BaseComponentProps>
    extends BaseComponent<BaseComponentProps, GoBackViewModel, GoBackVoice> {
    private goBackM: GoBackModel;
    private collideListener: CollideListener;
    private collideManager: CollideManager;

    public constructor(props: Props) {
        super(props, false);
        let params = props.navigation.state.params;
        let result = params.result;
        console.log(TAG, 'init<>' + result.destination);
        this.goBackM = new GoBackModel();
        let goBackVm = new GoBackViewModel(this.goBackM);
        goBackVm.updateState(result.destination);
        this.setViewModel(goBackVm);
        let goBackVoice = new GoBackVoice(goBackVm);
        this.setVoice(goBackVoice);
        console.log("FromMini","GoBackProvider init");

        this.collideListener = new CollideListener();
        this.collideManager = new CollideManager();
    }

    public componentDidMount() {
        super.componentDidMount();

        this.collideListener.onCollideStatusChanged((params: any) => {
            let data = JSON.parse(params.data);
            console.log(TAG, 'onCollideStatusChanged params=' + JSON.stringify(data));
            this.collideManager.onReceiveCollideEvent(data);

        });
        RobotApi.monitorCollideStatus(this.collideListener.getId());
    }

    public componentWillUnmount() {
        super.componentWillUnmount();

        RobotApi.unMonitorCollideStatus(this.collideListener.getId());
        this.collideListener.removeListener();
        this.collideManager.release();
    }

    public render(): React.ReactNode {
        let state = this.viewModel && this.viewModel.getState();
        let linearSpeed = FeatureConfig.getNavLinearSpeed();
        let angularSpeed = FeatureConfig.getNavAngularSpeed();
        console.log(TAG, 'render-> destination=' + state.destination
            + ' linearSpeed=' + linearSpeed
            + ' angularSpeed=' + angularSpeed);
        let navigationParam = new NavigationParam(state.destination, undefined
            , undefined, undefined, undefined, undefined, undefined, undefined
            , linearSpeed, angularSpeed);

        let showBackBtn = true;
        if (GuideBackInfo.getGuideBackPlace()) {
            showBackBtn = GuideBackInfo.isSupportGoBack();
        }
        let wakeupParam = new WakeupAndPreWakeupStartCheckParam(false, 3, 1.3, 45, true,
            3000, true, 20 * 1000, 2000, false, FeatureConfig.isAutoCollectFace() );
        return (
            <>
                <WakeupAndPreWakeupStartCheckComponent
                    param={wakeupParam}
                    onFinish={this.viewModel && this.viewModel.onDetectPersonFinish}
                />

                { this.goBackM.isNavigation() ?
                    <NavigationComponent
                        param={navigationParam}
                        onFinish={
                            this.viewModel && this.viewModel.onGoBackFinish
                        }
                        onStatusUpdate={
                            this.viewModel && this.viewModel.onGoBackStatusUpdate
                        }
                    /> : null
                }

                {navigationModel.getIsShowError() ?
                    <NavErrorView
                        onConfirm={() => {
                            this.viewModel && this.viewModel.onNavErrorConfirm();
                        }}
                        navErrorInfo={navigationModel.getNavErrorInfo()}
                    /> : <NavigationView viewModel={this.viewModel} showBackBtn={showBackBtn} /> }

            </>
        );
    }

}
