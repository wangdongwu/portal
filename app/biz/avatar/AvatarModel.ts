import { action, observable } from 'mobx';
import {
    ComponentEvent,
    HeadTurnMode,
    HeadTurnParam,
    NavigationParam
} from 'orionos-eve-core';

export class AvatarModel {
    @observable private state = {
        _isHeadRotate: false,
        _isNavigation: false,
        _isInAvatar: false
    };

    @observable.ref
    private navigationParam?: NavigationParam;
    @observable.ref private componentEvent: ComponentEvent = new ComponentEvent(
        -1
    );
    @observable.ref
    private headTurnParam: HeadTurnParam = new HeadTurnParam(
        HeadTurnMode.absolute,
        0,
        60,
        HeadTurnMode.absolute,
        70,
        60
    );

    private _reqId = 0;

    @action public reset = (): void => {
        this.state._isHeadRotate = false;
        this.state._isNavigation = false;
        this.state._isInAvatar = false;
    };

    @action
    public setAvatar(inAvatar: boolean): void {
        this.state._isInAvatar = inAvatar;
    }

    public isInAvatar(): boolean {
        return this.state._isInAvatar;
    }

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

    @action
    public setNavigation(isNavigation: boolean): void {
        this.state._isNavigation = isNavigation;
    }

    public isNavigation(): boolean {
        return this.state._isNavigation;
    }

    @action
    public setNavigationReqId(id: number): void {
        this._reqId = id;
    }

    public getNavigationReqId(): number {
        return this._reqId;
    }

    @action
    public setNavigationParam(navigationParam: NavigationParam): void {
        this.navigationParam = navigationParam;
    }

    public getNavigationParam(): any {
        if (!this.navigationParam) {
            console.log('Navigation params undefined');
        }
        return this.navigationParam;
    }

    @action
    public setComponentEvent(componentEvent: ComponentEvent): void {
        this.componentEvent = componentEvent;
    }

    public getComponentEvent(): ComponentEvent {
        return this.componentEvent;
    }
}

export const avatarStore = new AvatarModel();
