import {
    BaseViewModel,
    ComponentEvent,
} from 'orionos-eve-core';
import { motionStore } from './MotionModel';
import { MotionEvent } from './MotionEvent';

export class MotionViewModel extends BaseViewModel {
    private readonly TAG = 'MotionViewModel';
    private type: string;

    public constructor(type: string) {
        super('motion');

        this.type = type;
    }

    public onStart = (): void => {
        console.log(this.TAG, 'onStart ViewModel');

        this._resetHead();
    };

    public onStop = (): void => {
        console.log(this.TAG, 'onStop ViewModel');
        motionStore.setHeadRotate(false);
        this.type = '';
    };

    private _resetHead = (): void => {
        motionStore.setHeadRotate(false);
        motionStore.setHeadRotate(true);
    };

    public onHeadTurnFinish = (event?: ComponentEvent): boolean => {
        console.log('MotionViewModel onHeadTurnFinish', event);
        motionStore.setHeadRotate(false);
        this._apiTrigger(MotionEvent.finish, {});
        return true;
    };
}
