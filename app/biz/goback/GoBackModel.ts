import { action, observable } from 'mobx';

export class GoBackModel {
    @observable
    public state = {
        destination: '',
        distance: -1,
        status: 1,
        isNavigation: true,
    };

    public getState(): any {
        return this.state;
    }

    @action
    public setState(state: any): void {
        this.state = state;
    }

    @action
    public upDateDistance(distance: number): void {
        this.state.distance = distance;
    }

    @action
    public updateDestination(destination: string): void {
        this.state.destination = destination;
    }

    @action
    public setNavigation(isNavigation: boolean): void {
        this.state.isNavigation = isNavigation;
    }

    public isNavigation(): boolean {
        return this.state.isNavigation;
    }
}
