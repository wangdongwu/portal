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

import React from 'react';
import {ToastAndroid, View} from 'react-native';
import { observer } from 'mobx-react';
import {
    SpeakInfo,
    EMOJI_TYPE,
    speechApi,
    TextListener,
    BaseComponentProps,
    RobotApi,
    CommandListener,
    DanceOperation,
    LIGHT_EFFECT_TYPE,
    JustifyTextView
} from 'orionos-eve-core';
import { PreWakeUpProvider } from './PreWakeUpProvider';
import { PreWakeUpViewModel } from './PreWakeUpViewModel';

import { PreWakeUpResult } from './PreWakeUpEvent';

import { preWakeUpStore } from './PreWakeUpModel';
import MarqueeVertical from '../../view/MarqueeVertical';
import { PreWakeUpContent } from './PreWakeUpContent';
import { FeatureConfig } from '../../base/config/FeatureConfig';
import { PreWakeUpBean } from './PreWakeUpBean';
import { ReportUtils } from '../../utils/ReportUtils';
import I18n from '../../source/res/I18n';
import { TipCardView } from '../../view/TipCardView';
import { homeStore } from '../../model/HomeModel';
import I18nView from '../../source/view/I18nView';

interface PreWakeUpScreenState {
    lineTextList: string[];
    screenText: string;
}
@observer
export class PreWakeUpScreen<Props> extends React.Component<BaseComponentProps, PreWakeUpScreenState> {

    private static readonly TAG: string = 'PreWakeUpScreen';
    private preWakeUpAction?: PreWakeUpViewModel;
    private finishTTS: boolean = false;
    private finishText: boolean = false;
    private finisComponent: boolean = false;
    private preWakeUpData: any;
    private textListener?: TextListener;
    private isShowFlowerText: boolean = false;

    public constructor(props: BaseComponentProps) {
        super(props);
        preWakeUpStore.setIsWaitWakeUp(false);
        this.state = {
            lineTextList: [],
            screenText: ''
        }
        console.log("FromMini","PreWakeUpScreen init:" + JSON.stringify(this.props.navigation.state.params.result));
    }

    public componentDidMount(): void {
        console.log(PreWakeUpScreen.TAG, "进入预唤醒:");
        this.finisComponent = false;
        try {
            let data = JSON.parse(JSON.stringify(this.props.navigation.state.params.result));
            if (data && "_distance" in data && "_needMove" in data && "_preWakeupContent" in data) {
                this.preWakeUpData = new PreWakeUpBean(data._distance, data._needMove, data._preWakeupContent);
                let preWakeUpContent = this.preWakeUpData.preWakeupContent;
                console.log(PreWakeUpScreen.TAG, 'componentDidMount : preWakeUpData:' + preWakeUpContent.length);
                if (preWakeUpContent && preWakeUpContent.length > 0) {
                    let preContent = preWakeUpContent[this.getRandomInt(preWakeUpContent.length)];
                    let screenText = preContent.screen_text;
                    this.setState({
                        screenText: screenText
                    });
                    this.playFlowerTask(preContent);

                    if (homeStore.getBubbleStyle() === "Card") {
                        this.showTipCardView();
                        this.finishText = true;
                        this.isShowFlowerText = false;
                    } else {
                        this.isShowFlowerText = true;
                    }
                    preWakeUpStore.setIsWaitWakeUp(true);
                    this.performForward(this.preWakeUpData.needMove);
                } else {
                    this.preWakeUpAction && this.preWakeUpAction.preWakeupFinish();
                }
            } else {
                console.log(PreWakeUpScreen.TAG,"err data:" + data._distance + ", " + data._needMove + ", " + data._preWakeupContent);
                this.preWakeUpAction && this.preWakeUpAction.preWakeupFinish();
            }
        } catch (e) {
            console.log(PreWakeUpScreen.TAG,"not json:" + this.props.navigation.state.params.result);
        }
    }

    private getRandomInt(max: number): number {
        return Math.floor(Math.random() * Math.floor(max));
    }

    public setActions = (wakeViewModel: PreWakeUpViewModel): void => {
        this.preWakeUpAction = wakeViewModel;
    };

    private playFlowerTask = (preContent: PreWakeUpContent): void => {
        if (preContent) {
            console.log(PreWakeUpScreen.TAG, 'playFlowerTask preContent:' + preContent.screen_text + ' preContent.tts_txt:' + preContent.tts_txt);
            this.textListener && this.textListener.removeListener();
            this.textListener = new TextListener();
            this.textListener.setFinish((): void => {
                console.log(PreWakeUpScreen.TAG, 'playFlowerTask setFinish:' + preContent.tts_txt);
                if (!this.finisComponent) {
                    this.finishTTS = true;
                    this.preWakeupFinish();
                }
            });
            speechApi.playText(this.textListener.getId(), preContent.tts_txt);
            console.log(PreWakeUpScreen.TAG, 'prewaketype=' + this.props.navigation.state.params.type);
            let bubbleType;
            switch (homeStore.getBubbleStyle()) {
                case 'Bubble':
                    bubbleType = '1';
                    break;
                case 'Card':
                    bubbleType = '2';
                    break;
                default:
                    bubbleType = '3';
                    break;
            }
            if (this.props.navigation.state.params.type === -1) {
                ReportUtils.reportPreWeakUp('2', preContent.tts_txt, bubbleType);
            } else {
                ReportUtils.reportPreWeakUp('1', preContent.tts_txt,bubbleType);
            }
        }
    };

    private showFlowerAndText = (currentText: string): void => {
        console.log(PreWakeUpScreen.TAG, 'showFlowerAndText:' + currentText);
        if (this.preWakeUpAction) {
            console.log(PreWakeUpScreen.TAG, 'showFlowerAndText:wakeUpAction' + currentText);
            if (currentText && currentText.length > 0 && I18nView.t('showScreenTextView')) {
                this.preWakeUpAction.playEmojiContentView(EMOJI_TYPE.FLOWER, this.showScreenTextView(currentText));
            } else {
                this.finishText = true;
                this.preWakeUpAction.playEmojiContentView(EMOJI_TYPE.FLOWER, null);
            }
        }
    };

    private showTipCardView = (): void => {
        console.log(PreWakeUpScreen.TAG, 'showTipCardView');
        if (this.preWakeUpAction) {
            console.log(PreWakeUpScreen.TAG, 'showTipCardView:wakeUpAction');
            this.preWakeUpAction.playTipCardView(this.tipCardView());
        }
    };

    private performForward(needMove: boolean): void {
        FeatureConfig.isOpenInSituService().then((isInService: boolean) => {
            console.log(PreWakeUpScreen.TAG, 'isInSituService : ' + isInService);
            if (!isInService) {
                if (this.preWakeUpAction) {
                    return this.preWakeUpAction.isInPlaceAsync(0.35);
                } else {
                    return Promise.reject("preWakeUpAction");
                }
            } else {
                return Promise.reject("isInSituService");
            }
        }).then((result: boolean) => {
            if (this.preWakeUpAction) {
                let isForWard = needMove && result;
                let alreadyForward = preWakeUpStore.isAlreadyForward();
                console.log(PreWakeUpScreen.TAG, I18n.t('moveOn') + isForWard
                    + I18n.t('isAtReceptionPoint') + result
                    + I18n.t('situService') + FeatureConfig.isInSituService()
                    + I18n.t('backgroundSettings') + needMove
                    +  I18n.t('haveMovedForward') + alreadyForward);
                if (isForWard) {
                    return this.checkIfHasObstacle();
                } else {
                    return Promise.reject("isForWard");
                }
            }
        }).then((msg: any) => {
            console.log(PreWakeUpScreen.TAG, "checkIfHasObstacle : message: " + msg);
            if (msg === 'false') {
                DanceOperation.playLightEffect(LIGHT_EFFECT_TYPE.LIGHT_EFFECT_NAVI_BREATH);
                preWakeUpStore.setIsForWard(true);
                preWakeUpStore.setAlreadyForward(true);
            } else {
                return Promise.reject("checkIfHasObstacle");
            }
        }).catch((e: any): void => {
            console.log(PreWakeUpScreen.TAG, "performForward : e: " + e);
        });
    }

    private checkIfHasObstacle = () => {
        return new Promise((resolve, reject): void => {
            let action = new CommandListener();
            action.addListener(CommandListener.EVENT_RESULT, (msg: any): void => {
                if (msg && typeof msg !== 'undefined') {
                    let code = msg.result;
                    let message = msg.message;
                    console.log(PreWakeUpScreen.TAG, `checkIfHasObstacle : ${code} message: ${message}`);
                    if (code === 1 && message && typeof message !== 'undefined') {
                        resolve(message);
                    } else {
                        resolve('false');
                    }
                } else {
                    reject('false');
                }

                action.removeListener();
            });
            RobotApi.checkIfHasObstacle(action.getId(), -45, 45, 1.5);
        });
    };

    public render(): React.ReactChild {
        return (<>
            <PreWakeUpProvider
                {...this.props}
                setActions={this.setActions}
                triggerList={this.getTriggerList()}
            />

            {this.getJustifyTextView()}
        </>);
    }

    private getJustifyTextView() {
        return <JustifyTextView
            params={{
                maxWidth: 1740 / 3.5,
                text: this.state.screenText,
                textSize: 25,
                startTextColor: '#00000000',
                endTextColor: '#00000000'
            }}

            onChange={(event: any) => {
                let lineTextList = event.nativeEvent.lineTextList;
                console.log('event-- lineTextList=' + lineTextList);
                if (lineTextList) {
                    console.log('event-- lineList=' + JSON.parse(lineTextList));
                    this.setState({
                        lineTextList: JSON.parse(lineTextList)
                    }, () => {
                        this.isShowFlowerText && this.showFlowerAndText(this.state.screenText);
                    });
                }
            }}
        />;
    }

    private getTriggerList = (): SpeakInfo[] => {
        let triggerList: SpeakInfo[] = [
            {
                status: PreWakeUpResult.RESULT_CLICK,
                finishAction: this.clickFinish
            }
        ];
        return triggerList;
    };

    /**
     * 点击页面进入唤醒
     * */
    private clickFinish = (): void => {
        if (this.preWakeUpAction) {
            this.preWakeUpAction.triggerClick(null);
        }
    };

    private preWakeupFinish = (): void => {
        console.log(PreWakeUpScreen.TAG, 'preWakeupFinish :finishTTS :' + this.finishTTS + ' finishText: ' + this.finishText);
        if (this.preWakeUpAction) {
            if (this.finishTTS && this.finishText) {
                this.preWakeUpAction.preWakeupFinish();
                this.resetPreWakeUpState();
            }
        }
    };

    private resetPreWakeUpState = (): void => {
        this.finishTTS = false;
        this.finishText = false;
    };

    public showScreenTextView = (screenText: string): React.ReactNode => {
        console.log('event-- showScreenTextView=' + this.state.lineTextList);
        return (
            <View
                style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '100%',
                    position: 'absolute',
                    zIndex: 1,
                    marginTop: 210
                }}
            >
                {this.state.lineTextList && this.state.lineTextList.length > 0 ? (
                    <MarqueeVertical
                        textList={this.getMarqueeTextList(this.state.lineTextList)}
                        width={700}
                        height={60}
                        delay={3000}
                        direction={'up'}
                        numberOfLines={1}
                        bgContainerStyle={{ backgroundColor: '#00000000' }}
                        textStyle={{
                            fontSize: 25,
                            color: 'white',
                            textAlign: 'center'
                        }}
                        onFinish={this.onMarqueeVerticalFinish}
                    />) : null}

            </View>
        );
    };

    public tipCardView = (): React.ReactNode => {
        return (
            <TipCardView
                title={homeStore.getBubbleTitle()}
                contents={homeStore.getBubbles()}
            />
        );
    };

    private getMarqueeTextList(textList: string[]) {
        let textListTemp = [];
        for (let i = 0; i < textList.length; i++) {
            textListTemp.push({
                label: i + 1,
                value: textList[i]
            });
        }
        return textListTemp;
    }

    private getTextList = (screenText: string) => {
        let textListTemp = [];
        textListTemp.push({
            label: '1',
            value: screenText.substring(0, 7)
        });
        screenText.length > 7 &&
        textListTemp.push({
            label: '2',
            value: screenText.substring(7, 14)
        });
        screenText.length > 14 &&
        textListTemp.push({
            label: '3',
            value: screenText.substring(14, 21)
        });
        screenText.length > 21 &&
        textListTemp.push({
            label: '4',
            value: screenText.substring(21, 28)
        });
        return textListTemp;
    };

    public componentWillUnmount(): void {
        this.finisComponent = true;
        console.log(PreWakeUpScreen.TAG, 'componentWillUnmount');
        let action = new CommandListener();
        action.addListener(CommandListener.EVENT_RESULT, (result: number, message: string): void => {
            console.log(PreWakeUpScreen.TAG, 'reset head--> result=' + result + ' message=' + message);
        });
        RobotApi.resetHead(action.getId());
        action.removeListener();

        this.textListener && this.textListener.removeListener();
    }

    public onMarqueeVerticalFinish = () => {
        console.log(PreWakeUpScreen.TAG, 'onMarqueeVerticalFinish finisComponent: ' + this.finisComponent);
        if (!this.finisComponent) {
            this.finishText = true;
            this.preWakeupFinish();
        }
    };
}
