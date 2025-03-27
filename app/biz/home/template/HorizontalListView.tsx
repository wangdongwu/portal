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
import {
    FlatList,
    Image,
    ImageBackground,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { observer } from 'mobx-react';
import { HomeViewModel } from '../HomeViewModel';
import { homeStore } from '../../../model/HomeModel';
import ScalableView from '../../../view/ScalableView';
import preventDoublePress from '../../../utils/PreventDoublePress';
import I18n from '../../../source/res/I18n';
import I18nView from '../../../source/view/I18nView';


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
    }
});

const titleEnterAnimation = {
    from: {
        opacity: 0
    },
    to: {
        opacity: 1
    }
};

const queryStartAlphaAnimation = {
    from: {
        opacity: 0,
        translateY : 250
    },
    to: {
        opacity: 1.0,
        translateY: 0
    }
};

export interface CardViewProps {
    homeAction?: HomeViewModel;
    onLoad: any;
}

const notRecognizedTip = I18n.t('takeMeThere');
@observer
export class HorizontalListView extends Component<CardViewProps> {
    private homeAction?: HomeViewModel;
    private skillImageMap: string[];
    private QueryViewRefs = [];
    private scrollTimer: any;
    private scrollDuration = 15*1000;
    private queryViewTimer0: any;
    private queryViewTimer1: any;
    private queryViewTimer1_: any;
    private queryViewTimer2: any;
    private queryViewTimer2_: any;
    private queryViewTimer3: any;
    private queryViewTimer3_: any;
    private queryViewTimer4: any;
    private queryViewTimer4_: any;
    private queryViewTimer5: any;
    private queryViewTimer5_: any;
    private queryViewTimer6: any;
    private queryViewTimer6_: any;
    private queryViewTimer7: any;
    private queryViewTimer7_: any;
    private queryViewTimer8: any;
    private queryViewTimer8_: any;

    private hasScrolled: boolean = false;

    public constructor(props: CardViewProps) {
        super(props);
        this.homeAction = props.homeAction;
        this.skillImageMap = [
            require('../../../../img/home/home_card_default_img.png')
        ];
    }

    public componentDidMount(): void {
        if (this.homeAction) {
            this.removeScrollTimer();
            this.startTimer();
        }
    }

    private startTimer = (): void => {
        let  alphaDuration = 300;
        this.scrollTimer = setInterval((): void => {

            if (this.hasScrolled === true){
                return;
            }

            if(this.QueryViewRefs[0]){
                this.QueryViewRefs[0].transitionTo({ opacity: 0, translateY : -350, duration:alphaDuration});
                this.queryViewTimer0 = setTimeout((): void => {
                    this.QueryViewRefs[0].transition(
                        {opacity: 0, translateY : 250},
                        { opacity: 1.0,translateY : 0,  duration:alphaDuration}
                    );
                },320);
            }
            if(this.QueryViewRefs[1]){
                this.queryViewTimer1 = setTimeout((): void => {
                    this.QueryViewRefs[1].transitionTo({ opacity: 0, translateY : -350, duration:alphaDuration});
                },50);
                this.queryViewTimer1_ = setTimeout((): void => {
                    this.QueryViewRefs[1].transition(
                        {opacity: 0, translateY : 250},
                        { opacity: 1.0, translateY : 0,duration:alphaDuration}
                    );
                },350);
            }

            if(this.QueryViewRefs[2]){
                this.queryViewTimer2 = setTimeout((): void => {
                    this.QueryViewRefs[2].transitionTo({ opacity: 0, translateY : -350, duration:alphaDuration});
                },100);
                this.queryViewTimer2_ = setTimeout((): void => {
                    this.QueryViewRefs[2].transition(
                        {opacity: 0, translateY : 250},
                        { opacity: 1.0, translateY : 0, duration:alphaDuration}
                    );
                },400);
            }

            if(this.QueryViewRefs[3]){
                this.queryViewTimer3 = setTimeout((): void => {
                    this.QueryViewRefs[3].transitionTo({ opacity: 0, translateY : -350, duration:alphaDuration});
                },150);
                this.queryViewTimer3_ = setTimeout((): void => {
                    this.QueryViewRefs[3].transition(
                        {opacity: 0, translateY : 250},
                        { opacity: 1.0,translateY : 0,  duration:alphaDuration}
                    );
                },450);
            }

            if(this.QueryViewRefs[4]){
                this.queryViewTimer4 = setTimeout((): void => {
                    this.QueryViewRefs[4].transitionTo({ opacity: 0, translateY : -350, duration:alphaDuration});
                },200);
                this.queryViewTimer4_ = setTimeout((): void => {
                    this.QueryViewRefs[4].transition(
                        {opacity: 0, translateY : 250},
                        { opacity: 1.0,translateY : 0,  duration:alphaDuration}
                    );
                },500);
            }

            if(this.QueryViewRefs[5]){
                this.queryViewTimer5 = setTimeout((): void => {
                    this.QueryViewRefs[5].transitionTo({ opacity: 0, translateY : -350, duration:alphaDuration});
                },250);
                this.queryViewTimer5_ = setTimeout((): void => {
                    this.QueryViewRefs[5].transition(
                        {opacity: 0, translateY : 250},
                        { opacity: 1.0,translateY : 0,  duration:alphaDuration}
                    );
                },550);
            }

            if(this.QueryViewRefs[6]){
                this.queryViewTimer6 = setTimeout((): void => {
                    this.QueryViewRefs[6].transitionTo({ opacity: 0, translateY : -350, duration:alphaDuration});
                },250);
                this.queryViewTimer6_ = setTimeout((): void => {
                    this.QueryViewRefs[6].transition(
                        {opacity: 0, translateY : 250},
                        { opacity: 1.0,translateY : 0,  duration:alphaDuration}
                    );
                },600);
            }

            if(this.QueryViewRefs[7]){
                this.queryViewTimer7 = setTimeout((): void => {
                    this.QueryViewRefs[7].transitionTo({ opacity: 0, translateY : -350, duration:alphaDuration});
                },250);
                this.queryViewTimer7_ = setTimeout((): void => {
                    this.QueryViewRefs[7].transition(
                        {opacity: 0, translateY : 250},
                        { opacity: 1.0,translateY : 0,  duration:alphaDuration}
                    );
                },650);
            }

            if(this.QueryViewRefs[8]){
                this.queryViewTimer8 = setTimeout((): void => {
                    this.QueryViewRefs[8].transitionTo({ opacity: 0, translateY : -350, duration:alphaDuration});
                },250);
                this.queryViewTimer8_ = setTimeout((): void => {
                    this.QueryViewRefs[8].transition(
                        {opacity: 0, translateY : 250},
                        { opacity: 1.0,translateY : 0,  duration:alphaDuration}
                    );
                },700);
            }
        }, this.scrollDuration);
    };

    private removeQueryViewLoopTimer = (): void =>{
        if(this.queryViewTimer0){
            clearTimeout(this.queryViewTimer0);
        }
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
        if(this.queryViewTimer1_){
            clearTimeout(this.queryViewTimer1_);
        }
        if(this.queryViewTimer2_){
            clearTimeout(this.queryViewTimer2_);
        }
        if(this.queryViewTimer3_){
            clearTimeout(this.queryViewTimer3_);
        }
        if(this.queryViewTimer4_){
            clearTimeout(this.queryViewTimer4_);
        }
        if(this.queryViewTimer5_){
            clearTimeout(this.queryViewTimer5_);
        }
        if(this.queryViewTimer6_){
            clearTimeout(this.queryViewTimer6_);
        }
        if(this.queryViewTimer7_){
            clearTimeout(this.queryViewTimer7_);
        }
        if(this.queryViewTimer8_){
            clearTimeout(this.queryViewTimer8_);
        }
    };

    private removeScrollTimer = (): void =>{
        if (this.scrollTimer){
            clearInterval(this.scrollTimer);
        }
    };

    public componentWillUnmount(): void {
        this.removeScrollTimer();
        this.removeQueryViewLoopTimer();
    }

    public render(): React.ReactChild | null {
        let skillArray = homeStore.getSkillArray();
        return (
            <ImageBackground
                style={styles.backgroundImage}
                source={{ uri: 'file://' + homeStore.getBackgroundUrl() }}
                onLoad={this.props.onLoad}
            >
                {homeStore.getTitleBarType() === 'text' ? this._titleTextView() : this._titleImageView()}


                <View
                    style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between'
                    }}
                >

                    <View
                        style={{
                            marginLeft: 27,
                            marginTop: 17,
                            height: 180,
                        }}
                    >
                        <FlatList
                            data={skillArray.slice(2)}
                            overScrollMode={'never'}
                            renderItem={this._renderListItem}
                            numColumns={2}
                            onScroll={this.onFlatListScrollEvent}
                        />
                    </View>

                <Animatable.View
                    style={{
                        marginTop: 10,
                        marginRight: 27,
                        opacity : 0,
                        translateY: 20
                    }}
                    animation={queryStartAlphaAnimation}
                    duration={300}
                    delay={0}
                    ref={(row): void => {
                        this.QueryViewRefs[0] = row;
                    }}
                >
                    <FlatList
                        overScrollMode={'never'}
                        data={skillArray.slice(0, 2)}
                        renderItem={this._renderItem}
                        numColumns={1}
                    />
                </Animatable.View>

                </View>
            </ImageBackground>
        );
    }

    private onFlatListScrollEvent = (event: any): void =>{
        let offset = event.nativeEvent.contentOffset.y;
        console.log("ListView", " scroll distance:" + offset);
        if (offset > 0.01){
            this.hasScrolled = true;
        } else {
            this.hasScrolled = false;
        }
    };

    private _renderItem = ({ item , index}): React.ReactChild =>{
        let fixItemTip = this._getText(item.tip);
        return  (
            <ScalableView

                style={{ width: 140 }}
                activeOpacity={1}
                clickAction={()=> {
                    this.itemClick(item, fixItemTip);
                }}
            >
                <ImageBackground
                    source={
                        item.icon !== ''
                            ? { uri: 'file://' + item.icon }
                            : this._getDefaultBackImg()
                    }
                    style={{ width: 140, height: 74.3, margin: 2.85 }}
                    imageStyle={{ borderRadius: 2.85 }}
                >
                    <Text
                        style={{
                            fontFamily: 'PingFangSC-Medium',
                            fontSize: 13,
                            lineHeight: 17.1,
                            color: 'rgba(255,255,255,0.7)',
                            marginLeft: 11.4,
                            marginTop: 18.6
                        }}
                    >
                        {item.title}
                    </Text>
                    <Text
                        numberOfLines={1}
                        style={{
                            fontFamily: 'PingFangSC-Regular',
                            fontSize: 13.1,
                            lineHeight: 17.1,
                            color: 'rgba(255,255,255,1)',
                            marginLeft: 11.4
                        }}
                    >
                        {this.getItemTipSubstring(fixItemTip)}
                    </Text>
                </ImageBackground>
            </ScalableView>
        );
    };

    private getItemTipSubstring = (tip: string): string => {
        let limit = I18nView.t('homeTitleLimit');
        if (!tip){
            return '';
        }else if (tip.length < limit){
            return "“"+tip+"”";
        } else {
            let newText = tip.substring(0, limit - 1);
            return "“"+newText+"...”";
        }
    };

    private _renderListItem = ({ item, index }): React.ReactChild =>{
        let fixItemTip = this._getText(item.tip);
        return (
            <Animatable.View
                style={
                    index < 8 ? {
                        width: 170,
                        minHeight: 31,
                        marginBottom: 16,
                        opacity:0,
                        translateY: 250
                    } : {
                        width: 170,
                        minHeight: 31,
                        marginBottom: 16,
                        opacity:1,
                        translateY:0
                    }}
                animation={index < 8 ?queryStartAlphaAnimation : null}
                duration={300}
                delay={(index+1) * 50}
                ref={(row): void => {
                    this.QueryViewRefs[index+1] = row;
                }}
            >
                <TouchableOpacity
                    style={{
                        width: 170,
                        flexDirection: 'row'
                    }}
                    activeOpacity={0.5}
                    onPress={ (): void => {
                        preventDoublePress.responseTime = 1000;
                        preventDoublePress.onPress(()=>{
                            this.itemClick(item, fixItemTip);
                        });
                    }}
                >
                    <Image
                        source={
                            item.icon !== ''
                                ? { uri: 'file://' + item.icon }
                                : this._getDefaultBackImg()
                        }
                        style={{
                            marginTop : 5,
                            width: 26,
                            height: 26,
                        }}
                    />

                    <View
                        style={{
                            width: 146
                        }}
                    >
                        <Text
                            style={{
                                fontFamily: 'PingFangSC-Medium',
                                fontSize: 10,
                                lineHeight: 17.1,
                                color: 'rgba(255,255,255,0.7)',
                                marginLeft: 12
                            }}
                        >
                            {item.title}
                        </Text>
                        <Text
                            numberOfLines={2}
                            style={{
                                fontFamily: 'PingFangSC-Regular',
                                fontSize: 13,
                                lineHeight: 17.1,
                                color: 'rgba(255,255,255,1)',
                                marginLeft: 12
                            }}
                        >
                            {'“' + fixItemTip + '”'}
                        </Text>
                    </View>

                    {/*<Image*/}
                    {/*    source={require('../../../../img/home/home_triangle.png')}*/}
                    {/*    style={{*/}
                    {/*        width: 5.7,*/}
                    {/*        height: 10.6,*/}
                    {/*        marginTop: 5*/}
                    {/*    }}*/}
                    {/*/>*/}
                </TouchableOpacity>
            </Animatable.View>
        );
    };


    private _titleImageView = (): React.ReactChild => (
        <View
            style={{
                marginTop: 23.4,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center'
            }}
        >
            <Image
                source={{uri: 'file://' + homeStore.getTitleBarContent()}}
                style={{ width: 285.7, height: 57.1 ,overflow:'hidden'}}
            />
        </View>
    );

    private _titleTextView = (): React.ReactChild => (
        <Animatable.View
            style={{
                marginTop: 21,
                marginLeft: 27,
                flexDirection: 'row',
                // alignItems: 'center',
                // justifyContent: 'center',
                opacity:0
            }}
            animation={titleEnterAnimation}
        >
            {/*<Image*/}
            {/*    source={require('../../../../img/home/home_mic_img.png')}*/}
            {/*    style={{ width: 16, height: 22 }}*/}
            {/*/>*/}
            <Text
                style={{
                    fontFamily: 'PingFangSC-Regular',
                    fontSize: 15,
                    lineHeight: 29.7,
                    color: 'white'
                }}
            >
                {homeStore.getTitleBarContent()}
            </Text>
        </Animatable.View>
    );

    private _getText(tip: any): string {
        if (this.homeAction) {
            return this.homeAction.fixQueryLocationText(tip);
        }

        return tip;
    }

    public itemClick(item: any, skillTip: any): void {
        console.log('HomeView', JSON.stringify(item), skillTip);
        if (this.homeAction && item){
            this.homeAction.clickSkillItem(item, skillTip);
        }
    }

    private _getDefaultBackImg = (): string => {
        return this.skillImageMap[0];
    };
}
