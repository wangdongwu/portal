import { observable, action } from 'mobx';
import { ModuleHomeRide } from '../data/ModuleHomeRide';

export class HomeRideModel {
    private TAG: string = 'HomeRideModel';

    @observable.ref private rideStrList = [];
    @observable.ref private recommendMode = '0';
    @observable.ref private silenceTime = 5;

    private data?: ModuleHomeRide;

    public setData = (homeRide: ModuleHomeRide): void => {
        this.data = homeRide;
        this.initData(homeRide);
    };

    public reLoad = (): void => {
        if (this.data) {
            this.initData(this.data);
        }
    };

    private initData = (homeRide: ModuleHomeRide) => {
        this.setRecommendMode(homeRide.getRecommendMode());
        this.setSilenceTime(homeRide.getSilenceTtsTime());
        this.setRideStrList(homeRide.getRideStrLists());
    };

    @action public setRideStrList = (rideStrList: []): void => {
        this.rideStrList = rideStrList;
    };

    public getRideStrList(): any {
        console.log(this.TAG, 'getRideStrList cur', this.rideStrList);
        return this.rideStrList;
    };

    @action
    public setRecommendMode(recommendMode: any): void {
        this.recommendMode = recommendMode;
    }

    public getRecommendMode(): any {
        return this.recommendMode;
    }

    @action
    public setSilenceTime(silenceTime: any): void {
        console.log(this.TAG, 'setSilenceTime cur', this.silenceTime, ' new ', silenceTime);
        this.silenceTime = silenceTime;
    }

    public getSilenceTime(): any {
        console.log(this.TAG, 'getSilenceTime cur', this.silenceTime);
        return this.silenceTime;
    }
}

export const homeRideModel = new HomeRideModel();
