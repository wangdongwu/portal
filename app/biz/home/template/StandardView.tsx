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

import React, { Component } from 'react';
import { ImageBackground, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { observer } from 'mobx-react';
import { HomeViewModel } from '../HomeViewModel';
import { homeStore } from '../../../model/HomeModel';
import ScalableView2 from '../../../view/ScalableView2';
import CoverView from './CoverView';

const styles = StyleSheet.create({
    backgroundImage: {
        width: '100%',
        height: '100%',
        position: 'absolute'
    },
    imageStyle: {
        width: 100,
        height: 60,
        marginLeft: 15,
        marginBottom: 8
    },
    tipsTitle: {
        fontSize: 25,
        marginLeft: 15,
        marginBottom: 15,
        color: 'white'
    },
    navigation: {
        flexDirection: 'row',
        marginLeft: 15,
        marginBottom: 8
    },
    navigationItem: {
        flexDirection: 'column',
        marginRight: 50,
        textAlign: 'left',
        marginBottom: 8
    },
    navigationRowItem: {
        flexDirection: 'row',
        marginRight: 50,
        textAlign: 'left',
        marginBottom: 8
    },
    tipsRow: {
        flexDirection: 'row',
        fontSize: 20,
        alignSelf: 'flex-start',
        marginRight: 50,
        marginBottom: 8,
        color: 'white'
    },
    tips: {
        fontSize: 20,
        alignSelf: 'flex-start',
        marginBottom: 8,
        color: 'white'
    },
    scViewTouchStyleFirst: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginRight: 3,
        marginLeft: 5
    },
    scViewTouchStyleItem: {
        flex: 1,
        marginLeft: 3,
        marginRight: 3,
        flexDirection: 'column',
        justifyContent: 'space-between'
    },
    scrollViewHorizontalContainer: {
        flex: 1,
        justifyContent: 'center'
    },
    FaceParticleView: {
        width: '100%',
        height: '100%',
        position: 'absolute'
    },
});

const textflyInAnimation = {
    from: {
        opacity: 0,
        translateX:600,
        translateY:800,
        scale:1.6
    },
    to: {
        opacity: 1,
        translateX:0,
        translateY:0,
        scale:1
    }
};

const headerStartAlphaAnimation = {
    from: {
        opacity: 0,
    },
    to: {
        opacity: 1,
    }
};

const queryStartAlphaAnimation = {
    from: {
        opacity: 0,
    },
    to: {
        opacity: 0.9,
    }
};

const cardflyInAnimation = {
    from: {
        opacity: 0,
        translateX:600,
        translateY:500,
        scale:1.6
    },
    to: {
        opacity: 1,
        translateX:0,
        translateY:0,
        scale:1
    }
};

const cardStartAlphaAnimation = {
    from: {
        opacity: 0,
    },
    to: {
        opacity: 1,
    }
};


export interface StandardViewProps {
    homeAction?: HomeViewModel;
    onLoad: any;
}

const TAG = 'StandardView';
@observer
export class StandardView extends Component<StandardViewProps> {
    private homeAction?: HomeViewModel;
    private skillImageMap: string[];
    private scrollerView?: ScrollView | undefined;
    private scrollTimer: any;
    private scrollDuration = 10*1000;
    private loopPage: any = 0;
    private queryRowNum: number = 1;
    private QueryViewRefs = [];
    private queryViewTimer1: any;
    private queryViewTimer2: any;
    private queryViewTimer3: any;
    private queryViewTimer4: any;
    private queryViewTimer5: any;
    private queryViewTimer6: any;
    private queryViewTimer7: any;
    private queryViewTimer8: any;

    public constructor(props: StandardViewProps) {
        super(props);
        this.homeAction = props.homeAction;
        this.skillImageMap = [
            require('../../../../img/home/home_receive_btn.png'),
            require('../../../../img/home/home_route_img.png'),
            require('../../../../img/home/home_qa_img.png'),
            require('../../../../img/home/home_chat_img.png'),
            require('../../../../img/home/home_weather_img.png'),
            require('../../../../img/home/home_guide_img.png'),
            require('../../../../img/home/home_calendar_img.png'),
            require('../../../../img/home/home_cruise_img.png'),
            require('../../../../img/home/home_dance_img.png')
        ];

    }

    public componentDidMount(): void {
        if (this.homeAction) {
            this.loopPage = 0;
            this.removeScrollTimer();
            this.startTimer();
        }
    }

    private startTimer = (): void => {
        this.printlog('startTimer');
        let  alphaDuration = 200;
        this.scrollTimer = setInterval((): void => {
            this.printlog('scrollTimer active');
            if(this.QueryViewRefs[0]){
                this.QueryViewRefs[0].transitionTo({ opacity: 0,duration:alphaDuration});
                this.queryViewTimer1 = setTimeout((): void => {
                    this.QueryViewRefs[0].transitionTo({ opacity: 0.9, duration:alphaDuration});
                },800);
            }
            if(this.QueryViewRefs[1]){
                this.queryViewTimer2 = setTimeout((): void => {
                    this.QueryViewRefs[1].transitionTo({ opacity: 0, duration:alphaDuration});
                },160);
                this.queryViewTimer5 = setTimeout((): void => {
                    this.QueryViewRefs[1].transitionTo({ opacity: 0.9, duration:alphaDuration});
                },960);
            }

            if(this.QueryViewRefs[2]){
                this.queryViewTimer3 = setTimeout((): void => {
                    this.QueryViewRefs[2].transitionTo({ opacity: 0, duration:alphaDuration});
                },320);
                this.queryViewTimer6 = setTimeout((): void => {
                    this.QueryViewRefs[2].transitionTo({ opacity: 0.9, duration:alphaDuration});
                },1120);
            }

            if(this.QueryViewRefs[3]){
                this.queryViewTimer4 = setTimeout((): void => {
                    this.QueryViewRefs[3].transitionTo({ opacity: 0, duration:alphaDuration});
                },480);
                this.queryViewTimer8 = setTimeout((): void => {
                    this.updateLoopQueryData();
                },700);
                this.queryViewTimer7 = setTimeout((): void => {
                    this.QueryViewRefs[3].transitionTo({ opacity: 0.9, duration:alphaDuration});
                },1280);
            }

        }, this.scrollDuration);
    };

    private updateLoopQueryData(): void{
        let dataLength = homeStore.getQueryArray().length;
        let maxPage = 0;
        let lastDataLength;
        let currentPageQueryNum = 8;
        let beforePageQueryNum: number;
        if (dataLength > 0){
            this.loopPage++;
            beforePageQueryNum = this.loopPage * 8;
            lastDataLength = dataLength - this.loopPage * 8;
            maxPage = dataLength % 8 === 0 ? dataLength/8 : Math.floor(dataLength/8)+1;
            if (this.loopPage >= maxPage){
                this.loopPage = 0;
                beforePageQueryNum = 0;
                lastDataLength = dataLength;
            }

            this.printlog("maxPage:" + maxPage + " currentPage:" + this.loopPage
                    + " beforePageQueryNum: " + beforePageQueryNum + " lastDataLength: " + lastDataLength);

            if(lastDataLength >= 8){
                currentPageQueryNum = 8;
            }else if(lastDataLength < 8){
                currentPageQueryNum = lastDataLength;
            }
            if(currentPageQueryNum >=1){
                homeStore.setQuery1(homeStore.getQueryArray()[beforePageQueryNum]);
            }
            if(currentPageQueryNum >= 2){
                homeStore.setQuery2(homeStore.getQueryArray()[beforePageQueryNum+1]);
            }else{
                if (dataLength > 8){
                    homeStore.setQuery2(homeStore.getQueryArray()[1]);
                } else {
                    homeStore.setQuery2('');
                }
            }

            if(currentPageQueryNum >= 3){
                homeStore.setQuery3(homeStore.getQueryArray()[beforePageQueryNum+2]);
            }else{
                if (dataLength > 8){
                    homeStore.setQuery3(homeStore.getQueryArray()[2]);
                } else {
                    homeStore.setQuery3('');
                }
            }

            if(currentPageQueryNum >= 4){
                homeStore.setQuery4(homeStore.getQueryArray()[beforePageQueryNum+3]);
            }else{
                if (dataLength > 8){
                    homeStore.setQuery4(homeStore.getQueryArray()[3]);
                } else {
                    homeStore.setQuery4('');
                }
            }

            if(currentPageQueryNum >= 5){
                homeStore.setQuery5(homeStore.getQueryArray()[beforePageQueryNum+4]);
            }else{
                if (dataLength > 8){
                    homeStore.setQuery5(homeStore.getQueryArray()[4]);
                } else {
                    homeStore.setQuery5('');
                }
            }

            if(currentPageQueryNum >= 6){
                homeStore.setQuery6(homeStore.getQueryArray()[beforePageQueryNum+5]);
            }else{
                if (dataLength > 8){
                    homeStore.setQuery6(homeStore.getQueryArray()[5]);
                } else {
                    homeStore.setQuery6('');
                }
            }

            if(currentPageQueryNum >= 7){
                homeStore.setQuery7(homeStore.getQueryArray()[beforePageQueryNum+6]);
            }else{
                if (dataLength > 8){
                    homeStore.setQuery7(homeStore.getQueryArray()[6]);
                } else {
                    homeStore.setQuery7('');
                }
            }

            if(currentPageQueryNum === 8){
                homeStore.setQuery8(homeStore.getQueryArray()[beforePageQueryNum+7]);
            }else{
                if (dataLength > 8){
                    homeStore.setQuery8(homeStore.getQueryArray()[7]);
                } else {
                    homeStore.setQuery8('');
                }
            }
        }
    }


    private removeScrollTimer = (): void =>{
        if (this.scrollTimer){
            clearInterval(this.scrollTimer);
        }
    };

    private removeQueryViewLoopTimer = (): void =>{
        if(this.queryViewTimer1){
            clearTimeout(this.queryViewTimer1);
        }
        if(this.queryViewTimer2){
            clearTimeout(this.queryViewTimer2);
        }
        if(this.queryViewTimer3){
            clearTimeout(this.queryViewTimer3);
        }
        if(this.queryViewTimer4){
            clearTimeout(this.queryViewTimer4);
        }
        if(this.queryViewTimer5){
            clearTimeout(this.queryViewTimer5);
        }
        if(this.queryViewTimer6){
            clearTimeout(this.queryViewTimer6);
        }
        if(this.queryViewTimer7){
            clearTimeout(this.queryViewTimer7);
        }
        if(this.queryViewTimer8){
            clearTimeout(this.queryViewTimer8);
        }
    }

    public componentWillUnmount(): void {
        this.removeScrollTimer();
        this.removeQueryViewLoopTimer();
        this.loopPage = 0;
    }

    private printlog(log: string): void {
        console.log(TAG + ': ' + log);
    }

    public render(): React.ReactChild | null {
        return (
            // <View
            //     style={styles.backgroundImage}
            // >
            <ImageBackground
                style={styles.backgroundImage}
                source={{ uri: 'file://' + homeStore.getBackgroundUrl() }}
                onLoad={this.props.onLoad}
            >
                <Animatable.View
                    style={{
                        marginTop: 26,
                        marginLeft:29,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'flex-start',
                        opacity:0
                    }}
                    animation={textflyInAnimation}
                    duration={640}
                    delay={260}
                >
                    <CoverView
                        haveCover={homeStore.haveCover()}
                        style={{ flexDirection: 'row', width: 280, alignItems: 'center'}}
                    >
                        <Animatable.Image
                            source={require('../../../../img/home/home_mic_img.png')}
                            style={{ width: 16, height: 22,opacity:0}}
                            animation={headerStartAlphaAnimation}
                            duration={200}
                            delay={360}
                        />
                        <Animatable.Text
                            numberOfLines={1}
                            style={{
                                flex: 1,
                                fontFamily: 'PingFangSC-Regular',
                                fontSize: 17,
                                lineHeight: 30,
                                marginLeft:10,
                                color: 'white',
                                opacity:0
                            }}
                            animation={headerStartAlphaAnimation}
                            duration={200}
                            delay={360}
                        >
                            {homeStore.getTitleBarContent()}
                        </Animatable.Text>
                    </CoverView>
                </Animatable.View>
                <Animatable.View
                    style={{
                        marginLeft: 29,
                        marginTop: 13,
                        height: 452,
                        flexDirection:'row'
                    }}
                >
                    <Animatable.View
                        animation={textflyInAnimation}
                        duration={640}
                        delay={260}
                        style={{ width: '60%' }}
                    >
                        <ScrollView
                            ref={(scrollerView): void => {
                                this.scrollerView = scrollerView;
                            }}
                            scrollEnabled={false}
                            showsVerticalScrollIndicator={false}
                            overScrollMode={'never'}
                            style={{
                                flexDirection:'column'
                            }}
                        >
                            <CoverView
                                haveCover={homeStore.haveCover()}
                                style={{ flex: 1}}
                            >
                                {this._centerSubViews(homeStore.getQueryArray())}
                            </CoverView>
                        </ScrollView>
                    </Animatable.View>

                    <Animatable.View
                        animation={cardflyInAnimation}
                        duration={640}
                        delay={520}
                        style={{ width: '40%',marginTop:5 }}
                    >
                        <ScrollView
                            horizontal={true}
                            showsHorizontalScrollIndicator={false}
                            overScrollMode={'never'}
                        >
                            {this._renderScroolItem(homeStore.getSkillArray())}
                        </ScrollView>
                    </Animatable.View>
                </Animatable.View>

            </ImageBackground>
        );
    }


    private calculateRowDelayTime(rowNum: number): number{
        let delayTime = (rowNum + 1) * 160;
        return delayTime;
    }

    private _centerSubViews(
        queryArray: any
    ): React.ReactElement[] | null {
        let length = queryArray.length;
        if (length < 1) {
            return null;
        }
        let itemArray = [];
        let delayTime = 0;

        this.printlog('queryArray.length: ' + queryArray.length);
        for (let j = 0; j < 4; j++) {
            delayTime = this.calculateRowDelayTime(j) + 360;
            this.printlog('row:' + j);
            itemArray.push(
                <Animatable.View
                    style={{ height: 39.7,flexDirection : 'row',opacity:0, marginLeft: 5, marginRight: 5}}
                    animation={queryStartAlphaAnimation}
                    duration={200}
                    delay={delayTime}
                    ref={(row) => this.QueryViewRefs[j] = row}
                >
                    {this._renderCenterScroolItemChild(j)}
                    {this._renderCenterScroolItemChild(j+4)}
                </Animatable.View>
            );
        }
        return itemArray;
    };

    private getQueryTextByindex(index: number): string|undefined{
        switch(index){
            case 0:
                return homeStore.query1;
            case 1:
                return homeStore.query2;
            case 2:
                return homeStore.query3;
            case 3:
                return homeStore.query4;
            case 4:
                return homeStore.query5;
            case 5:
                return homeStore.query6;
            case 6:
                return homeStore.query7;
            case 7:
                return homeStore.query8;
        }
    }

    private _renderCenterScroolItemChild(index: any): React.ReactChild {
        let queryText = this._getQueryText(this.getQueryTextByindex(index));
        return (
            <ScalableView2
                activeOpacity={0.5}
                clickAction={(): void => {
                    if (this.homeAction && queryText.length > 0) {
                        this.homeAction.queryByText(queryText);
                    }
                }}
            >
                <Text
                    numberOfLines={1}
                    style={{
                        fontFamily: 'PingFangSC-Regular',
                        fontSize: 14.3,
                        textAlign: 'left',
                        color: 'white',
                        width: 137.5,
                        lineHeight: 19.4,
                        marginTop: 10,
                        marginBottom: 10
                    }}
                >
                    {queryText.length > 0 ? '“' + queryText + '”': ''}
                </Text>
            </ScalableView2>
        );
    };

    private _getQueryText(queryText: any): string {
        if (this.homeAction) {
            return this.homeAction.fixQueryLocationText(queryText);
        }
        return queryText;
    }

    private _renderScroolItem (
        skillArray: any
    ): React.ReactElement[] | null {
        let length = skillArray.length;
        if (length < 1) {
            return null;
        }
        let itemArray = [];
        itemArray.push(
            <Animatable.View
                style={{opacity:0}}
                animation={cardStartAlphaAnimation}
                duration={360}
                delay={880}
            >
                <ScalableView2
                    key={skillArray[0].switchCheckModeText}
                    activeOpacity={0.5}
                    clickAction={() => {
                        this.skillItemClick(skillArray[0]);
                    }}
                >
                    <ImageBackground
                        source={
                            skillArray[0].icon !== ''
                                ? { uri: 'file://' + skillArray[0].icon }
                                : this._getImageByIndex(0)
                        }
                        style={{
                            width: 102,
                            height: 142,
                            marginTop:5,
                            marginRight:5
                        }}
                        imageStyle={{ borderRadius: 3 }}
                        onLoad={this.props.onLoad}
                    >
                        <Text
                            style={{
                                fontFamily: 'PingFangSC-Regular',
                                fontSize: 14,
                                color: 'white',
                                marginLeft: 10,
                                marginTop: 11,
                                maxWidth: 70,
                            }}
                        >
                            {skillArray[0].title}
                        </Text>
                    </ImageBackground>
                </ScalableView2>
            </Animatable.View>
        );
        for (let i = 1; i < skillArray.length - 1; i += 2) {
            itemArray.push(
                <View style={{ flexDirection: 'column' }}>
                    {this._renderScroolItemChild(skillArray[i],i)}
                    {this._renderScroolItemChild(skillArray[i + 1],i+1)}
                </View>
            );
        }
        console.log(TAG, 'length=' + skillArray.length);
        if (length % 2 === 0) {
            itemArray.push(
                <View>
                    {this._renderScroolItemChild(skillArray[length - 1],length-1)}
                </View>
            )
        }
        itemArray.push(
            <View
                style={{
                    width: 31.4,
                    height: 137.1
                }}
            ></View>
        );
        return itemArray;
    };

    private calculateCardAlphaAnimationDelayTime(index: number): number{
        let delayTime = index * 120;
        return delayTime;
    }

    private _renderScroolItemChild(skill: any,index: number): React.ReactChild {
        if (!skill) {
            return (<></>);
        }
        let alphaAnimationStartDelayTime = this.calculateCardAlphaAnimationDelayTime(index) + 880;
        return (
            <Animatable.View
                style={{opacity:0}}
                animation={cardStartAlphaAnimation}
                duration={360}
                delay={alphaAnimationStartDelayTime}
            >
                <ScalableView2
                    key={skill.switchCheckModeText}
                    activeOpacity={0.5}
                    clickAction={(): void => {
                        this.skillItemClick(skill);
                    }}
                >
                    <ImageBackground
                        source={
                            skill.icon !== ''
                                ? { uri: 'file://' + skill.icon }
                                : this._getImageByIndex(index)
                        }
                        style={{ width: 103, height: 68, marginTop:5,marginRight:5}}
                        imageStyle={{ borderRadius: 3 }}
                    >
                        <Text
                            style={{
                                fontFamily: 'PingFangSC-Regular',
                                fontSize: 14,
                                color: 'white',
                                marginLeft: 10,
                                marginRight:5,
                                marginTop: 11
                            }}
                        >
                            {skill.title}
                        </Text>
                    </ImageBackground>
                </ScalableView2>
            </Animatable.View>
        );
    };

    private _getImageByIndex = (index: number): string => {
        if (this.skillImageMap.length > index) {
            return this.skillImageMap[index];
        } else {
            return this.skillImageMap[this.skillImageMap.length-1];
        }
    };

    private skillItemClick = (skill: any): void =>{
        console.log('HomeView StandardView ItemClick', JSON.stringify(skill));
        if (this.homeAction && skill){
            let fixSkillTip = this.homeAction.fixQueryLocationText(skill.tip);
            this.homeAction.clickSkillItem(skill, fixSkillTip);
        }
    }
}
