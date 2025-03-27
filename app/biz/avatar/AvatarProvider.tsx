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

import * as React from 'react';
import { observer } from 'mobx-react';
import {
    BaseComponent,
    HeadTurnComponent,
    NavigationComponent,
    SpeakInfo,
    BaseComponentProps,
    triggerManager,
    CollideListener,
    RobotApi
} from 'orionos-eve-core';

import { AvatarViewModel } from './AvatarViewModel';
import { AvatarVoice } from './AvatarVoice';
import { avatarStore } from './AvatarModel';
import { AvatarTrigger } from './AvatarTrigger';
import { navigationModel } from '../navigation/NavigationModel';
import { NavErrorView } from '../navigation/NavErrorView';
import { CollideManager } from '../manager/CollideManager';

export interface AvatarProps extends BaseComponentProps {
    triggerMap: Map<number, SpeakInfo>;
}

const TAG = 'AvatarProvider';

triggerManager.addTrigger(new AvatarTrigger());

@observer
export class AvatarProvider extends BaseComponent<AvatarProps,
AvatarViewModel,
AvatarVoice> {
    private avatarViewModel: AvatarViewModel;
    private collideListener: CollideListener;
    private collideManager: CollideManager;

    public constructor(props: AvatarProps) {
        super(props, true);
        this.avatarViewModel = new AvatarViewModel(props);
        let voice = new AvatarVoice(this.avatarViewModel);
        voice.setSpeakInfoMap(props.triggerMap);
        this.setViewModel(this.avatarViewModel);
        this.setVoice(voice);
        console.log("FromMini","AvatarProvider init");

        this.collideListener = new CollideListener();
        this.collideManager = new CollideManager();
    }

    public componentDidMount(): void {
        super.componentDidMount();

        this.collideListener.onCollideStatusChanged((params: any) => {
            let data = JSON.parse(params.data);
            console.log(TAG, 'onCollideStatusChanged params=' + JSON.stringify(data));
            this.collideManager.onReceiveCollideEvent(data);

        });
        RobotApi.monitorCollideStatus(this.collideListener.getId());
    }

    public componentWillUnmount(): void {
        super.componentWillUnmount();

        RobotApi.unMonitorCollideStatus(this.collideListener.getId());
        this.collideListener.removeListener();
        this.collideManager.release();
    }

    public render(): React.ReactNode {
        let headTurnParam = avatarStore.getHeadTurnParam();
        let navigationParam = avatarStore.getNavigationParam();

        return (
            <>
                {avatarStore.isHeadRotate() ? (
                    <HeadTurnComponent
                        param={headTurnParam}
                        onFinish={
                            this.viewModel && this.viewModel.onHeadTurnFinish
                        }
                    />
                ) : null}
                {avatarStore.isNavigation() ? (
                    <NavigationComponent
                        param={navigationParam}
                        onStatusUpdate={
                            this.viewModel && this.viewModel.onStatusUpdate
                        }
                        onFinish={
                            this.viewModel && this.viewModel.onFinish
                        }
                    />
                ) : null}

                {navigationModel.getIsShowError() ?
                    <NavErrorView
                        onConfirm={() => {
                            this.viewModel && this.viewModel.onNavErrorConfirm();
                        }}
                        navErrorInfo={navigationModel.getNavErrorInfo()}
                    /> : null}
            </>
        );
    }
}
