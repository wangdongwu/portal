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
import { observer } from 'mobx-react';
import {
    BaseComponent,
    BaseComponentProps,
    FaceTrackSoundLocalizationComponent,
    PersonAppearComponent,
    PersonDisappearComponent,
    PersonDisappearParam,
    PersonAppearParam,
    SoundLocalizationParam,
    StandardFaceTrackParam,
    triggerManager,
    WakeupAndPreWakeupStartCheckParam,
    speechApi
} from 'orionos-eve-core';
import { HomeViewModel } from './HomeViewModel';
import { HomeVoice } from './HomeVoice';
import { HomeTrigger } from './HomeTrigger';
import { RobotInfo } from '../../base/config/RobotInfo';
import { RegisterUtils } from '../../utils/RegisterUtils';
import { FeatureConfig } from '../../base/config/FeatureConfig';
import { homeStore } from '../../model/HomeModel';

const Display = require('react-native-display').default;

triggerManager.addTrigger(new HomeTrigger());

export interface HomeProps extends BaseComponentProps {
    setActions: (homeAction: HomeViewModel) => void;
}

@observer
export class HomeProvider extends BaseComponent<HomeProps,
HomeViewModel,
HomeVoice> {
    public static navigationOptions = {
        header: (): null => null
    };

    private readonly TAG = 'HomeProvider';
    private personId: number = -1;
    private personName: string = '';
    private homeViewModel: HomeViewModel;
    private wakeupParam: WakeupAndPreWakeupStartCheckParam;
    private wakeupType: number;
    private eventId: number;
    private mPersonDisappearParam: PersonDisappearParam;
    private mPersonDisappearParam1: PersonDisappearParam;
    private mPersonAppearParam: PersonAppearParam;
    private mPersonAppearParam2: PersonAppearParam;
    private mPersonAppearParam3: PersonAppearParam;


    public constructor(props: HomeProps) {
        super(props, false);
        this.homeViewModel = new HomeViewModel();
        let voice = new HomeVoice(this.homeViewModel);
        this.setViewModel(this.homeViewModel);
        props.setActions(this.homeViewModel);
        this.setVoice(voice);
        let person =
            props.navigation.state.params &&
            props.navigation.state.params.person;
        this.personId = person && person.id;
        let angle =
            props.navigation.state.params &&
            props.navigation.state.params.result &&
            props.navigation.state.params.result.angle;
        this.personName = person && person.name;
        this.wakeupType =
            props.navigation.state.params &&
            props.navigation.state.params.type;
        this.eventId =
            props.navigation.state.params &&
            props.navigation.state.params.eventId;
        let isMoveBody = !RobotInfo.isCharging;
        this.homeViewModel.setSoundParams(new SoundLocalizationParam(
            angle,
            isMoveBody
        ));
        this.homeViewModel.setFaceTrackParams(new StandardFaceTrackParam(
            this.personId,
            3,
            60,
            false,
            FeatureConfig.getHomeInvalidTime(),
            false,
            2,
            isMoveBody
        ));
        this.wakeupParam = new WakeupAndPreWakeupStartCheckParam(
            true,
            1.3,
            undefined,
            undefined,
            false,
            undefined,
            false,
            12000,
            undefined
        );

        this.mPersonDisappearParam = new PersonDisappearParam(
            undefined,//personId
            undefined,//personName
            1.3,//maxDistance
            120,//maxFaceAngleX
            true,//isNeedInCompleteFace
            undefined,//isNeedBody
            6000,//disappearTimeout
            undefined//lostTimeout
        );
        let isAutoCollectFace = FeatureConfig.isAutoCollectFace();
        console.log('HomeProvider props isAutoCollectFace :', isAutoCollectFace);
        this.mPersonAppearParam = new PersonAppearParam();
        this.mPersonAppearParam.isNeedRecognize = isAutoCollectFace;
        this.mPersonAppearParam2 = {
            appearTimeout: 8000,
            isNeedRecognize: isAutoCollectFace
        };
        this.mPersonAppearParam3 = {
            appearTimeout:20000,
            maxDistance:1.0,
            isNeedBody:true,
            isNeedRecognize: isAutoCollectFace
        };

        this.mPersonDisappearParam1 = new PersonDisappearParam(
            undefined,//personId
            undefined,//personName
            1.0,//maxDistance
            120,//maxFaceAngleX
            true,//isNeedInCompleteFace
            undefined,//isNeedBody
            2000,//disappearTimeout
            undefined//lostTimeout
        );

        console.log('HomeProvider props:', JSON.stringify(props));
    }

    public componentWillUnmount(): void {
        super.componentWillUnmount();
        console.log(this.TAG, 'componentWillUnmount');
    }

    public render(): React.ReactChild {
        console.log(this.TAG,'render');

        return (
            <>
                {this.homeViewModel && this.homeViewModel.updateEmojiAndHomeBGImage()}

                {this.getHomeViewStartState()}

                {this.homeViewModel.getResetPersonDisappear() ? (
                    <PersonDisappearComponent
                        onFinish={this.homeViewModel.onPersonDisappearFinish}
                        param={this.mPersonDisappearParam}
                    />
                ) : null}

                {!this.homeViewModel.getAvoidWakeupState() &&
                !(global.globalMode.isInCannotLookMod && global.globalMode.isInCannotLookMod()) ? (
                        <FaceTrackSoundLocalizationComponent
                            onStatusUpdate={this.homeViewModel.onStatusUpdate}
                            onFinish={this.homeViewModel.onFaceTrackFinish}
                            soundLocalizationParam={this.homeViewModel.getSoundParams()}
                            standardFaceTrackParam={this.homeViewModel.getFaceTrackParams()}
                        />
                    ) : null}

                {RegisterUtils.getInstance().getRegisterAsk() ? (
                    <PersonAppearComponent  //开始人脸识别,语音数据，用于解析出人名
                        param={this.mPersonAppearParam}
                        onStatusUpdate={this.homeViewModel.updatePersonAppear}
                        onFinish={ //组件返回结果
                            this.homeViewModel.startPersonAppear
                        }
                    />
                ) : null}

                {homeStore.getRecognizeRetry() ? (
                    <PersonAppearComponent
                        param={this.mPersonAppearParam2}
                        onFinish={
                            this.homeViewModel.wakePersonRecognizeResult
                        }
                    />
                ) : null}

                {homeStore.isGreeting() ? (
                    <PersonAppearComponent
                        param={this.mPersonAppearParam2}
                        onFinish={
                            this.homeViewModel.greetPersonRecognizeResult
                        }
                    />
                ) : null}

            </>
        );
    }

    private getHomeViewStartState = (): void => {
        let eventData = this.props.navigation.state.params &&
            this.props.navigation.state.params.result;
        this.homeViewModel && this.homeViewModel._initHomeStartType(this.wakeupType, this.eventId, eventData);
    };

    protected onForeGround = (param?: any) => {
        console.log(this.TAG, 'Lifecycle:onForeGround setRecognizeMode true');
        speechApi.setRecognizeMode(FeatureConfig.isEnableRecognizeContinueSwitch());
    };

}
