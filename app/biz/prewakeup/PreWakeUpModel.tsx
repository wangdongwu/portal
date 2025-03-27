import {action, observable} from 'mobx';
import {ComponentEvent} from 'orionos-eve-core';

export default class PreWakeUpModel {

    @observable public wakeUp = {
        isForWard: false,
        isWaitWakeUp:false,
        alreadyForward:false
    };

    @observable.ref private componentEvent: ComponentEvent = new ComponentEvent(-1);

    @action public setIsForWard(isForWard: boolean) {
        this.wakeUp.isForWard = isForWard;
    }

    public isForWard(): boolean {
        return this.wakeUp.isForWard;
    }

    public isWaitWakeUp(): boolean{
        return this.wakeUp.isWaitWakeUp;
    }

    public isAlreadyForward(): boolean{
        return this.wakeUp.alreadyForward;
    }

    @action
    public setComponentEvent(componentEvent: ComponentEvent): void {
        this.componentEvent = componentEvent;
    }

    public getComponentEvent(): ComponentEvent {
        return this.componentEvent;
    }

    @action public setIsWaitWakeUp(isWaitWakeUp: boolean){
        this.wakeUp.isWaitWakeUp = isWaitWakeUp;
    }

    @action public setAlreadyForward(alreadyForward: boolean){
        this.wakeUp.alreadyForward = alreadyForward;
    }
}

export const preWakeUpStore = new PreWakeUpModel();
