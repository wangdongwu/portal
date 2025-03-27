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
import { PreWakeUpEvent } from './PreWakeUpEvent';
import { ReportUtils } from '../../utils/ReportUtils';
// import { ModuleChangeReportStatus } from '../../common/datacenter/report/ModuleChangeReportStatus';
import { RobotUtils } from '../../base/config/RobotUtils';

export class PreWakeUpTrigger extends Trigger {
    public constructor() {
        super(TriggerChannel.preWakeUp);
    }

    public navSwitch = (from: string, to: string): void => {
        // ModuleChangeReportStatus.Instance().switchTask(to);
    };

    public trigger = (protocol: TriggerProtocol): void => {
        console.log("PreWakeUpTrigger", "protocol.eventId:" + protocol.eventId);
        switch (protocol.eventId) {
            case PreWakeUpEvent.waitTimeout:
            case PreWakeUpEvent.preWakeUpFinish:
                this._trigger(TriggerChannel.wakeUp, protocol);
                break;
            case PreWakeUpEvent.visualWakeup:
                this._trigger(TriggerChannel.home, protocol);
                RobotUtils.getInstance().readyForStartWakeup();
                ReportUtils.reportWeakUp('1', 2);
                break;
            default:
                this._trigger(TriggerChannel.home, protocol);
                RobotUtils.getInstance().readyForStartWakeup();
                if (protocol.type === -1) {
                    ReportUtils.reportWeakUp('4',2);
                } else {
                    ReportUtils.reportWeakUp(protocol.type.toString(), 2);
                }
                break;
        }
    };
}
