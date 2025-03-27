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

import { DataCenterUtils, DataCenter } from 'orionos-eve-core';
import { FeatureConfig } from './base/config/FeatureConfig';
import { WakeUpScreen } from './biz/wakeup/WakeUpScreen';
import {BuildVersion} from "../BuildVersion";

export class App extends React.Component {

    public constructor(props: any) {
        super(props);
        console.log('BaseScene', 'BaseScene constructor ***!!!!' + JSON.stringify(this.props));

        console.log('Opk Init', BuildVersion.id + " : " + BuildVersion.version);

        FeatureConfig.load();
        DataCenter.init();
        DataCenterUtils.getInstance()
            .initData()
            .then(value => {
            });

    }

    public render(): React.ReactChild | null {

        return (<>
            <WakeUpScreen
                {...this.props}
            />
        </>);
    }

}
