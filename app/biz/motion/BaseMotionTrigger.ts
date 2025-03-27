import { Trigger, TriggerProtocol } from 'orionos-eve-core';
import { TriggerChannel } from '../../base/constant/TriggerChannel';
import { ModuleChangeReportStatus } from '../../report/ModuleChangeReportStatus';
import { MotionEvent } from './MotionEvent';

export class BaseMotionTrigger extends Trigger {
    public constructor() {
        super(TriggerChannel.motion);
    }

    public navSwitch = (from: string, to: string): void => {
        //ModuleChangeReportStatus.Instance().switchTask(to);
    };

    public trigger = (protocol: TriggerProtocol): void => {
        switch (protocol.eventId) {
            case MotionEvent.finish:
                this._trigger(TriggerChannel.wakeUp, protocol);
                break;
            default:
                this._trigger(TriggerChannel.wakeUp, protocol);
                break;
        }
    };
}
