import { Trigger, TriggerProtocol } from 'orionos-eve-core';
import { TriggerChannel } from '../../base/constant/TriggerChannel';
import { ModuleChangeReportStatus } from '../../report/ModuleChangeReportStatus';

export class ChargeTrigger extends Trigger {
    public constructor() {
        super(TriggerChannel.charge);
    }

    public navSwitch = (from: string, to: string): void => {
        //ModuleChangeReportStatus.Instance().switchTask(to);
    };

    public trigger = (protocol: TriggerProtocol): void => {
        console.log('ChargeTrigger...ChargeTrigger');
        this.stopTTS();
        this._trigger(TriggerChannel.wakeUp, protocol);
    };
}
