import { observable, action } from 'mobx';
import { ComponentEvent,ModuleDataMgr } from 'orionos-eve-core';
import { TemplateInfo } from '../biz/home/HomeInterface';
import { RobotInfo } from '../base/config/RobotInfo';
import I18n from '../source/res/I18n';

const TAG = 'HomeModel';

export class HomeModel {
    @observable private home = {
        isShowView: false,
        isShowMaskToast: false,
        isPlayMaskTts: false,
        isGreeting: false,
    };
    @observable private recognizeRetry: boolean = false;
    @observable private controlModalShow: boolean = false;
    @observable private controlSilent: boolean = false;// 是否静默方式
    private needMaskView: boolean = false;

    @observable private wakeKnowPeople ={
        show: false,
        text: ''
    };

    @observable private recommend = {
        enabled: false,
        screenText: '',
        confirmText: '',
        cancelText: '',
        actionCmd: '',
        needStartSilence: false
    };

    @observable.ref private skillArray: any[] = [];
    @observable.ref private queryArray = [];
    @observable.ref private templateInfo?: TemplateInfo;
    @observable.ref private componentEvent: ComponentEvent = new ComponentEvent(-1);

    @observable public query1: string = '';
    @observable public query2: string = '';
    @observable public query3: string = '';
    @observable public query4: string = '';
    @observable public query5: string = '';
    @observable public query6: string = '';
    @observable public query7: string = '';
    @observable public query8: string = '';

    @action public setTemplateInfo = (templateInfo?: TemplateInfo): void => {
        this.templateInfo = templateInfo;
       
        if(this.templateInfo?.lang_config && this.templateInfo?.lang_config.lang_list){
            let lang_list = this.templateInfo?.lang_config.lang_list;
            if(lang_list.length){
                this.templateInfo.lang_config.lang_list = RobotInfo.filterSupportedLangList(lang_list);
            }
        }
        // set时候更新图片路径信息
        if (this.templateInfo?.conciseContent && this.templateInfo?.conciseContent.image) {
            ModuleDataMgr.getResFile(
                'module_reception',
                this.templateInfo?.conciseContent.image
            )
                .then((data: any): void => {
                    console.log(TAG, 'getResPath resData', data);
                    // @ts-ignore
                    this.templateInfo.conciseContent.image = 'file://' + data;
                })
                .catch();
        }
    };

    public getTemplateInfo = (): TemplateInfo | undefined => {
        return this.templateInfo;
    };

    public haveCover = (): boolean => {
        if (!this.templateInfo) {
            return false;
        }
        return this.templateInfo.haveCover;
    };

    @action
    public setSkillArray(skillArray: any[]): void {
        this.skillArray = skillArray;
    }

    @action
    public setQuery1(query: string): void {
        this.query1 = query;
    }

    @action
    public setQuery2(query: string): void {
        this.query2 = query;
    }

    @action
    public setQuery3(query: string): void {
        this.query3 = query;
    }

    @action
    public setQuery4(query: string): void {
        this.query4 = query;
    }

    @action
    public setQuery5(query: string): void {
        this.query5 = query;
    }

    @action
    public setQuery6(query: string): void {
        this.query6 = query;
    }

    @action
    public setQuery7(query: string): void {
        this.query7 = query;
    }

    @action
    public setQuery8(query: string): void {
        this.query8 = query;
    }

    public getSkillArray(): any {
        return this.skillArray;
    }

    @action
    public setQueryArray(queryArray: []): void {
        this.queryArray = queryArray;
        this.updateQuery();
    }

    @action
    public updateQuery(): void {

        let length = this.queryArray.length;
        console.log(TAG, 'updateQuery, length: ' + length);

        if (length >= 1) {
            this.setQuery1(this.queryArray[0]);
        } else {
            this.setQuery1('');
        }

        if (length >= 2) {
            this.setQuery2(this.queryArray[1]);
        } else {
            this.setQuery2('');
        }

        if (length >= 3) {
            this.setQuery3(this.queryArray[2]);
        } else {
            this.setQuery3('');
        }

        if (length >= 4) {
            this.setQuery4(this.queryArray[3]);
        } else {
            this.setQuery4('');
        }

        if (length >= 5) {
            this.setQuery5(this.queryArray[4]);
        } else {
            this.setQuery5('');
        }

        if (length >= 6) {
            this.setQuery6(this.queryArray[5]);
        } else {
            this.setQuery6('');
        }

        if (length >= 7) {
            this.setQuery7(this.queryArray[6]);
        } else {
            this.setQuery7('');
        }

        if (length >= 8) {
            this.setQuery8(this.queryArray[7]);
        } else {
            this.setQuery8('');
        }
    }

    public getQueryArray(): any {
        return this.queryArray;
    }

    public getBackgroundUrl(): string {
        return this.templateInfo && this.templateInfo.background ? this.templateInfo.background : '';
    }

    public getLangConfig(): any {
        return this.templateInfo && this.templateInfo.lang_config ? this.templateInfo.lang_config : {};
    }

    public getEmojiBackgroundUrl(): string {
        return this.templateInfo && this.templateInfo.faceBackground ? this.templateInfo.faceBackground : '';
    }

    public getTitleBarContent(): string {
        return this.templateInfo
            ? this.templateInfo.titleBarContent
            : I18n.t('skillMain');
    }

    public getTitleBarType(): string {
        return this.templateInfo ? this.templateInfo.titleBarType : 'text';
    }

    @action
    public setShowView(bShow: boolean): void {
        console.log(TAG, 'setShowView:' + bShow);
        this.home.isShowView = bShow;
        console.log(TAG, 'setShowView result:' + this.home.isShowView);
    }

    public isShowView(): boolean {
        console.log(TAG, 'isShowView:' + this.home.isShowView);
        return this.home.isShowView;
    }

    @action
    public setComponentEvent(componentEvent: ComponentEvent): void {
        this.componentEvent = componentEvent;
    }

    public getComponentEvent(): ComponentEvent {
        return this.componentEvent;
    }

    public getBubbles = (): any => {
        this.setDefaultBubble();
        if (this.templateInfo
            && this.templateInfo.bubbleContents
            && this.templateInfo.bubbleContents.robot) {
            console.log(TAG, 'robot=' + this.templateInfo.bubbleContents.robot);
            return this.templateInfo.bubbleContents.robot;
        }
    };

    public getBubbleTitle = (): string => {
        this.setDefaultBubble();
        if (this.templateInfo
            && this.templateInfo.bubbleContents
            && this.templateInfo.bubbleContents.title) {
            console.log(TAG, 'robot=' + this.templateInfo.bubbleContents.title);
            return this.templateInfo.bubbleContents.title;
        } else {
            return I18n.t('youCanSayMe');
        }
    };

    public getBubbleStyle = (): string => {
        this.setDefaultBubble();
        if (this.templateInfo
            && this.templateInfo.bubbleContents
            && this.templateInfo.bubbleContents.faceStyle) {
            return this.templateInfo.bubbleContents.faceStyle;
        } else {
            return 'Standard';
        }
    };

    private setDefaultBubble = (): void => {

        if (this.templateInfo) {
            if (!this.templateInfo.bubbleContents ||
                !this.templateInfo.bubbleContents.faceStyle ||
                this.templateInfo.bubbleContents.faceStyle != I18n.t('faceStyle') &&
                this.templateInfo.bubbleContents.faceStyle != 'Standard') {
                this.templateInfo.bubbleContents = {
                    faceStyle: I18n.t('faceStyle'),
                    robot: I18n.t('needHelp'),
                    title: I18n.t('youCanSayMe')
                };
                console.log(TAG, 'setDefaultBubble' + JSON.stringify(this.templateInfo.bubbleContents));
            }
        }
    };

    @action
    public setShowMaskView(isShow: boolean): void {
        console.log(TAG, 'setShowMaskView: cur' + this.home.isShowMaskToast + ' new ' + isShow);
        this.home.isShowMaskToast = isShow;
    }

    public isShowMaskView(): boolean {
        console.log(TAG, 'isShowView:' + this.home.isShowMaskToast);
        return this.home.isShowMaskToast;
    }

    public setNeedMaskView(need: boolean): void {
        this.needMaskView = need;
    }

    public getNeedMaskView(): boolean{
        return this.needMaskView;
    }

    @action
    public setPlayMaskTts(isPlay: boolean): void {
        this.home.isPlayMaskTts = isPlay;
    }

    public isPlayMaskTts(): boolean {
        return this.home.isPlayMaskTts;
    }

    @action
    public setGreeting(isGreeting: boolean): void {
        console.log(TAG, 'setGreeting:' + isGreeting + 'this.home.isGreeting:' + this.home.isGreeting);
        this.home.isGreeting = isGreeting;
    }

    public isGreeting(): boolean {
        return this.home.isGreeting;
    }

    @action
    public setRecommendAndShow(recommend: any, needStartSilence: boolean): void {
        this.recommend.screenText = recommend.screen_text;
        this.recommend.confirmText = recommend.confirm_text;
        this.recommend.cancelText = recommend.cancel_text;
        this.recommend.actionCmd = recommend.action_cmd;
        this.recommend.enabled = true;
        this.recommend.needStartSilence = needStartSilence;
    }

    @action
    public hideRecommendView(): void {
        this.recommend.enabled = false;
    }

    public isShowRecommendView(): boolean {
        return this.recommend.enabled;
    }

    public getRecommend(): any {
        return this.recommend;
    }

    @action
    public setWakeKnowPeopleToastAndShow(text: string): void {
        this.wakeKnowPeople.text = text;
        this.wakeKnowPeople.show = true;
    }

    @action
    public hideWakeKnowPeopleToast(): void {
        this.wakeKnowPeople.show = false;
    }

    public getWakeKnowPeopleText(): string {
        return this.wakeKnowPeople.text;
    }

    public isShowWakeKnowPeopleToast(): boolean {
        return this.wakeKnowPeople.show;
    }

    public setRecognizeRetry(retry: boolean): void {
        this.recognizeRetry = retry;
    }

    public getRecognizeRetry(): boolean {
        return this.recognizeRetry;
    }

    public setControlModalShow(show: boolean): void {
        this.controlModalShow = show;
    }

    public getControlModalShow(): boolean {
        return this.controlModalShow;
    }

    @action
    public setControlSilent(controlSilent: boolean): void {
        this.controlSilent = controlSilent;
    }

    public get getControlSilent(): boolean {
        return this.controlSilent;
    }

    public getConciseContent(): any {
        // @ts-ignore
        console.log(TAG,"ConciseContent",JSON.stringify(this.templateInfo.conciseContent));
        if(this.templateInfo && this.templateInfo.conciseContent){
            console.log(TAG,"ConciseContent",JSON.stringify(this.templateInfo.conciseContent));
            return this.templateInfo.conciseContent;
        }
    }

    public getConciseContentTitle = (): string => {
        // @ts-ignore
        console.log(TAG,"ContentTitle",JSON.stringify(this.templateInfo.conciseContent.title));
        if(this.templateInfo && this.templateInfo.conciseContent){
            console.log(TAG,"ContentTitle",JSON.stringify(this.templateInfo.conciseContent.title));
            return this.templateInfo.conciseContent.title;
        }else {
            return I18n.t('skillMain');
        }
    }

    public getConciseContentImage = (): string => {
        // @ts-ignore
        console.log(TAG,"ContentImage",JSON.stringify(this.templateInfo.conciseContent.image));
        if(this.templateInfo && this.templateInfo.conciseContent){
            console.log(TAG,"ContentImage",JSON.stringify(this.templateInfo.conciseContent.image));
            return this.templateInfo.conciseContent.image;
        }else {
            return "";
        }
    }

    public getConciseContentSuggestion = (): string => {
        // @ts-ignore
        console.log(TAG,"suggestion",JSON.stringify(this.templateInfo.conciseContent));
        if(this.templateInfo && this.templateInfo.conciseContent){
            console.log(TAG,"suggestion",this.templateInfo.conciseContent.suggestion)
            return this.templateInfo.conciseContent.suggestion;
        }else {
            return "";
        }
    }

    public getConciseContentSuggestionFun = (): string => {
        // @ts-ignore
        console.log(TAG,"suggestionExt function",this.templateInfo.conciseContent.suggestionExt.function)
        if(this.templateInfo && this.templateInfo.conciseContent){
            console.log(TAG,"suggestionExt function",this.templateInfo.conciseContent.suggestionExt.function)
            return this.templateInfo.conciseContent.suggestionExt.function;
        }else {
            return "";
        }
    }

    public getConciseContentSuggestionTip = (): string => {
        // @ts-ignore
        console.log(TAG,"suggestionExt SuggestionTip",this.templateInfo.conciseContent.suggestionExt.function)
        if(this.templateInfo && this.templateInfo.conciseContent){
            console.log(TAG,"suggestionExt SuggestionTip",this.templateInfo.conciseContent.suggestionExt.function)
            return this.templateInfo.conciseContent.suggestionExt.tip;
        }else {
            return "";
        }
    }
}

export const homeStore = new HomeModel();
