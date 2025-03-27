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

export class LanguageTrigger extends Trigger {
    public constructor() {
        super('chooseLanguage');
    }

    public navSwitch = (from: string, to: string): void => {
        // ModuleChangeReportStatus.Instance().switchTask(to);
    };

    public trigger = (protocol: TriggerProtocol): void => {
        console.log('LanguageScreen click trigger');

        this._trigger(TriggerChannel.home, protocol);
    };
}
