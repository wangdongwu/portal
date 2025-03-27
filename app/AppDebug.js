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

import { DeviceEventEmitter } from 'react-native';
import {
    listenersManager,
    triggerManager,
    GlobalFaceParticleView, GlobalEmojiPlayerView
} from 'orionos-eve-core';
import React from 'react';
import { FeatureConfig } from './base/config/FeatureConfig';
import I18n from './source/res/I18n';
import AppContainer from './navigation';

export default class Guide extends React.Component {

    constructor(props) {
        super(props);
        console.log('Debug portal');
        FeatureConfig.load();
        FeatureConfig.addSettingsListener();
        listenersManager.listen(DeviceEventEmitter);
        triggerManager.start();

        //修改语言 zh-CN en-US
        I18n.locale = 'zh-CN';
    }

    componentWillMount() {
        console.log('Guide', 'componentWillMount');
    }

    componentDidMount() {
        console.log('Guide', 'componentDidMount');
    }

    componentWillUnmount() {
        console.log('Guide', 'componentWillUnmount');

        triggerManager.stop();
    }

    render() {

        return (
            <>
                <GlobalFaceParticleView/>
                <AppContainer/>
                <GlobalEmojiPlayerView/>
            </>
        );
    }
}
