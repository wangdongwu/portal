import {action, observable} from "mobx";

export class NavigationModel {

    @observable private state = {
        isShowError: false,
        navErrorInfo: undefined
    };

    @action
    public setIsShowError = (isShow: boolean) => {
        this.state.isShowError = isShow;
    };

    @action
    public setNavErrorInfo = (navErrorInfo: any) => {
        this.state.navErrorInfo = navErrorInfo;
    };

    public getIsShowError = () => {
        return this.state.isShowError;
    };

    public getNavErrorInfo = () => {
        return this.state.navErrorInfo;
    }

}

export const navigationModel = new NavigationModel();
