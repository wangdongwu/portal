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
import * as Animatable from 'react-native-animatable';
import { Image, ImageBackground, ScrollView, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { observer } from 'mobx-react';
import { HomeViewModel } from '../HomeViewModel';
import { homeStore } from '../../../model/HomeModel';
import ScalableView2 from '../../../view/ScalableView2';
import CoverView from './CoverView';
import preventDoublePress from '../../../utils/PreventDoublePress';
import I18n from '../../../source/res/I18n';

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
})
const titleEnterAnimation = {
    from: {
        opacity: 0
    },
    to: {
        opacity: 1
    }
}
const headerStartAlphaAnimation = {
    from: {
        opacity: 0,
    },
    to: {
        opacity: 1,
    }
}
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

export interface SimpleViewViewProps {
    homeAction?: HomeViewModel;
    onLoad: any;
}

const TAG = 'SimpleView';
@observer
export class SimpleView extends Component<SimpleViewViewProps> {
    private homeAction?: HomeViewModel;
    private loopPage: any = 0;
    private skillImageMap: string[];
    private scrollTimer: any;
    private currentPage: any=0;
    private self: any;

    public constructor(props: SimpleViewViewProps) {
        super(props);
        this.homeAction = props.homeAction;
        this.skillImageMap = [
            require('../../../../img/home/home_card_default_img.png')
        ];
    }

    public componentDidMount(): void {
        if (this.homeAction) {
            this.loopPage = 0;
        }
        this.startTimer();
    }

    public componentWillUnmount(): void {
        this.loopPage = 0;
        clearInterval(this.scrollTimer);
    }

    private printlog(log: string): void {
        console.log(TAG + ': ' + log);
    }

    private startTimer = (): void => {
        this.scrollTimer=setInterval((): void=>{
            var scrollView = this.refs.scrollView;
            let offSet =0;
            let sumPage=homeStore.getQueryArray().length/4;
            if(homeStore.getQueryArray().length%4!=0){
                sumPage=sumPage+1;
            }
            console.log(TAG+'sumPage:'+sumPage);
            if(this.currentPage+1<sumPage){
                this.currentPage=this.currentPage+1;
                console.log(TAG+'currentpage:'+this.currentPage);
                offSet = this.currentPage*152;
            }else{
                this.currentPage=0;
            }
            console.log(TAG+':'+offSet);
            scrollView.scrollTo({x: 0, y: offSet, animated: true});
        },5000)
    };

    private onScrollBeginDrag = (): void => {
        // 清除定时器
        console.log(TAG+'onScrollBeginDrag:');
        clearInterval(this.scrollTimer);
    }

    private onScrollEndDrag = (): void => {
        // 重新开启定时器
        console.log(TAG+'onScrollEndDrag:');
        this.startTimer();
    }

    public render(): React.ReactChild | null {
        let skillArray = homeStore.getSkillArray();
        if (skillArray.length < 1) {
            return null;
        }
        console.log(TAG,'conciseContentImage: ', this.homeAction.conciseContentImage);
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
                            marginLeft: 30,
                            marginTop: 14,
                            height: 180,
                        }}
                    >
                        <ScalableView2
                            key={skillArray[0].switchCheckModeText}
                            activeOpacity={0.5}
                            clickAction={() => {
                                this.skillItemClick2(homeStore.getConciseContentSuggestionFun(),homeStore.getConciseContentSuggestionTip());
                            }}
                        >
                            <Image
                                source={{uri: homeStore.getConciseContentImage()}}
                                // source={require('../../../../img/home/home_weather_img.png')}
                                style={{width: 320, height: 160, borderRadius:8 }}/>
                        </ScalableView2>
                    </View>
                    <View style={{
                        flexDirection: 'column',
                        marginTop: 0 ,
                        marginLeft: 22
                    }}>
                        <View>
                            <CoverView
                                haveCover={homeStore.haveCover()}
                                style={{ flexDirection: 'row', width: 280, alignItems: 'center'}}
                            >
                                <Animatable.Image
                                    source={require('../../../../img/home/home_mic_img.png')}
                                    style={{ width: 11, height: 15,opacity:0}}
                                    animation={headerStartAlphaAnimation}
                                    duration={200}
                                    delay={360}
                                />
                                <Animatable.Text
                                    numberOfLines={1}
                                    style={{
                                        flex: 1,
                                        fontFamily: 'PingFangSC-Regular',
                                        fontSize: 14,
                                        lineHeight: 24,
                                        marginLeft: 9,
                                        color: 'white',
                                        opacity:0
                                    }}
                                    animation={headerStartAlphaAnimation}
                                    duration={200}
                                    delay={360}
                                >
                                    {I18n.t('sayMe')}
                                </Animatable.Text>
                            </CoverView>
                        </View>
                        <View style={{width: 200,height: 152}}>
                            <ScrollView
                                ref="scrollView"
                                horizontal={false}
                                showsHorizontalScrollIndicator={false}
                                overScrollMode={'never'}
                                onScrollBeginDrag={this.onScrollBeginDrag}    //开始拖拽
                                onScrollEndDrag={this.onScrollEndDrag}   //结束拖拽
                            >
                                {this._renderScroolItem(homeStore.getQueryArray())}
                            </ScrollView>
                        </View>
                    </View>
                </View>
            </ImageBackground>
        );
    }

    private _renderScroolItem (skillArray: any): React.ReactElement[] | null {
        console.log("_renderScroolItem",skillArray);
        let length = skillArray.length;
        if (length < 1) {
            return null;
        }
        let itemArray = [];
        for (let i = 0; i < length; i++) {
            itemArray.push(
                <View style={{ flexDirection: 'row'}}>
                    {this._renderScroolItemChild(skillArray[i],i)}
                </View>
            );
        }
        return itemArray;
    }

    private _renderScroolItemChild(skill: any,index: number): React.ReactChild {
        console.log("_renderScroolItemChild",skill);
        return (
            <TouchableOpacity
                style={{
                    // width:200,
                    borderRadius:15,
                    backgroundColor:"#3C8DFF",
                    height: 26,
                    opacity: 0.9,
                    marginTop:12,
                }}
                onPress={ (): void => {
                    preventDoublePress.responseTime = 1000;
                    preventDoublePress.onPress(()=>{
                        this.skillItemClick(skill);
                    });
                }}
            >
                <Text style={{
                    height: 17,
                    fontSize: 11,
                    fontFamily: "PingFangSC-Regular",
                    textAlign: 'left',
                    color: 'white',
                    lineHeight: 16,
                    marginTop: 5,
                    marginLeft: 10,
                    marginRight: 10
                }}>
                    "{skill}"
                </Text>
            </TouchableOpacity>
        );
    }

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
                marginTop: 26,
                marginLeft: 30,
                flexDirection: 'row',
                opacity:0
            }}
            animation={titleEnterAnimation}
        >
            <Text
                style={{
                    fontFamily: 'PingFangSC-Regular',
                    fontSize: 17,
                    lineHeight: 30,
                    color: 'white'
                }}
            >
                {homeStore.getConciseContentTitle()}
            </Text>
        </Animatable.View>
    );

    private skillItemClick = (skill: any): void =>{
        console.log('SimpleView ItemClick', JSON.stringify(skill));
        if (this.homeAction && skill){
            // let fixSkillTip = this.homeAction.fixQueryLocationText(skill.tip);
            this.homeAction.clickSkillItem(skill, skill);
        }
    }

    private skillItemClick2 = (skill: any,fixSkillTip: string): void =>{
        console.log('SimpleView ItemClick2', JSON.stringify(skill),JSON.stringify(fixSkillTip));
        if (this.homeAction && skill){
            this.homeAction.clickSkillItem(skill, fixSkillTip);
        }
    }
}
