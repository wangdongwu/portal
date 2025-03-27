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

import {action, observable} from 'mobx';
import {ComponentEvent} from 'orionos-eve-core';
import { ModuleRemoteGreet } from '../data/ModuleRemoteGreet';

export default class WakeUpModel {

    @observable public wakeUp = {
        isGoBack: false,
        isTurnHeadGroup: false,
        lastPreWakeupTime:0,
        isReturn:false,
        maxDistance:ModuleRemoteGreet.sDefault_Distance
    };

    @observable.ref private componentEvent: ComponentEvent = new ComponentEvent(-1);

    @action public setIsGoBack(isGoBack: boolean): void {
        this.wakeUp.isGoBack = isGoBack;
    }

    @action public setIsReturn(isReturn: boolean): void {
        this.wakeUp.isReturn = isReturn;
    }

    @action public setLastPreWakeUpTime(preWakeUpTime: number): void {
        this.wakeUp.lastPreWakeupTime = preWakeUpTime;
    }

    @action public setMaxDistance(maxDistance: number): void {
        this.wakeUp.maxDistance = maxDistance;
    }

    public isGoBack(): boolean {
        return this.wakeUp.isGoBack;
    }

    public isReturn(): boolean{
        return this.wakeUp.isReturn;
    }

    public lastPreWakeUpTime(): number {
        return this.wakeUp.lastPreWakeupTime;
    }

    public maxDistance(): number {
        return this.wakeUp.maxDistance;
    }

    @action
    public setComponentEvent(componentEvent: ComponentEvent): void {
        this.componentEvent = componentEvent;
    }

    public getComponentEvent(): ComponentEvent {
        return this.componentEvent;
    }

    @action public setHeadTurnGroup(headTurnGroup: boolean): void {
        this.wakeUp.isTurnHeadGroup = headTurnGroup;
    }

    public isTurnHeadGroup(): boolean {
        return this.wakeUp.isTurnHeadGroup;
    }
}

export const wakeUpStore = new WakeUpModel();
