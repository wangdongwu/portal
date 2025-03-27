import { action, observable } from 'mobx';
import {
    HeadTurnMode,
    HeadTurnParam,
} from 'orionos-eve-core';

export class MotionModel {
    @observable private state = {
        _isHeadRotate: false,
    };

    @observable.ref
    private headTurnParam: HeadTurnParam = new HeadTurnParam(
        HeadTurnMode.absolute,
        0,
        60,
        HeadTurnMode.absolute,
        70,
        60
    );

    @action public reset = (): void => {
        this.state._isHeadRotate = false;
    };

    @action
    public setHeadRotate(isHeadRotate: boolean): void {
        this.state._isHeadRotate = isHeadRotate;
    }

    public isHeadRotate(): boolean {
        return this.state._isHeadRotate;
    }

    public getHeadTurnParam(): HeadTurnParam {
        return this.headTurnParam;
    }

}

export const motionStore = new MotionModel();
