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

import { Trigger, TriggerProtocol } from 'orionos-eve-core';
import { TriggerChannel } from '../../base/constant/TriggerChannel';
// import { ModuleChangeReportStatus } from '../../common/datacenter/report/ModuleChangeReportStatus';
import { HomeEvent } from './HomeEvent';
import { FeatureConfig } from '../../base/config/FeatureConfig';

export class HomeTrigger extends Trigger {
    public constructor() {
        super(TriggerChannel.home);
    }

    public navSwitch = (from: string, to: string): void => {
        // ModuleChangeReportStatus.Instance().switchTask(to);
    };

    public trigger = (protocol: TriggerProtocol): void => {
        console.log('HomeTrigger protocol:  ', JSON.stringify(protocol));
        switch (protocol.eventId) {
            case HomeEvent.locationlist:
                this._trigger(TriggerChannel.destination, protocol);
                break;
            case HomeEvent.introduction:
                this._trigger(TriggerChannel.guide, protocol);
                break;
            case HomeEvent.queryLocation:
                console.log('HomeTrigger protocol:  hzjhzj',  ' isElevatorControlEnabled=' + FeatureConfig.isElevatorControlEnabled());
                if (FeatureConfig.isElevatorControlEnabled()) {
                    this._trigger(TriggerChannel.elevatorLeading, protocol);
                } else {
                    this._trigger(TriggerChannel.queryLocation, protocol);
                }
                break;
            case HomeEvent.reception:
                this._trigger(TriggerChannel.reception, protocol);
                break;
            case HomeEvent.cruise:
                this._trigger(TriggerChannel.cruise, protocol);
                break;
            case HomeEvent.guide:
                this._trigger(TriggerChannel.guide, protocol);
                // this._trigger(TriggerChannel.restaurantKit, protocol);
                break;
            case HomeEvent.dance:
                this._trigger(TriggerChannel.dance, protocol);
                break;
            case HomeEvent.groupPhoto:
                this._trigger(TriggerChannel.groupPhoto, protocol);
                break;
            case HomeEvent.navigation:
                this._trigger(TriggerChannel.navigation, protocol);
                break;

            case HomeEvent.language:
                this._trigger('language', protocol);
                break;

            case HomeEvent.chooseLanguage:
                this._trigger('chooseLanguage', protocol);
                break;
            default:
                this._trigger(TriggerChannel.wakeUp, protocol);
                break;
        }
    };
}
