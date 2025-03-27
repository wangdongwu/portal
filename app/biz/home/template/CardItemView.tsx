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
import { Animated, Easing, TouchableOpacity } from 'react-native';
import preventDoublePress from '../../../utils/PreventDoublePress';

export interface CardProps {
    clickAction: () => void;
}

export default class CardItemView extends Component <CardProps>{

    private parallelAnimated: any;
    private pressInAnimation: any;
    private pressOutAnimation: any;

    public state = {
        viewOpacityValue : new Animated.Value(1),
        viewSizeValue : new Animated.Value(0),
        scaleValue : new Animated.Value(1)
    };

    public constructor(props: CardProps) {
        super(props);
    }

    private startEnterAnimation(delayTime: any): void {
        this.parallelAnimated = Animated.parallel(
            [
                Animated.timing(
                    this.state.viewOpacityValue,
                    {
                        toValue: 1,
                        duration: 500,
                        delay:delayTime,
                        useNativeDriver: true
                    }
                ),
                Animated.timing(
                    this.state.viewSizeValue,
                    {
                        toValue: 1,
                        duration: 500,
                        easing: Easing.ease,
                        delay:delayTime,
                        useNativeDriver: true
                    }
                ),
                Animated.spring(
                    this.state.scaleValue,
                    {
                        toValue : 1,
                        friction : 2,
                        tension : 10,
                        delay:delayTime,
                        useNativeDriver: true
                    }
                )
            ],
            {
                stopTogether: false
            }
        );
        this.parallelAnimated.start();
    }

    public componentWillMount(): void {
        const { index } = this.props;
        if (index < 8){
            this.state.viewOpacityValue.setValue(0);
            this.state.viewSizeValue.setValue(0);
            this.state.scaleValue.setValue(1.1);
            console.log("CardItemView", "ainimation:" + index);
            let dealyTime = (index % 2 === 0 ? index /2 * 100 : ((index-1)/2) * 100);
            this.startEnterAnimation(dealyTime);
        }  else {
            this.state.viewOpacityValue.setValue(1);
            this.state.viewSizeValue.setValue(1);
            this.state.scaleValue.setValue(1);
        }

    }

    public componentWillUnmount(): void {
        this.parallelAnimated && this.parallelAnimated.stop();
        this.pressInAnimation &&this.pressInAnimation.stop();
        this.pressOutAnimation && this.pressOutAnimation.stop();
    }

    private startPressInAnimation = (): void => {
        this.pressInAnimation = Animated.timing(this.state.scaleValue, {
            toValue: 0.9,
            duration : 100,
            useNativeDriver: true
        });
        this.pressInAnimation && this.pressInAnimation.start();
    };

    private startPressOutAnimation = (): void => {
        this.pressOutAnimation = Animated.timing(this.state.scaleValue, {
            toValue: 1,
            duration: 100,
            useNativeDriver: true
        });
        this.pressOutAnimation && this.pressOutAnimation.start();
    };

    public render(): React.ReactChild | null {
        const { item, index } = this.props;
        return (
            <TouchableOpacity
                onPressIn={() => {
                    this.startPressInAnimation();
                }}
                onPress={() =>{
                    preventDoublePress.responseTime = 1000;
                    preventDoublePress.onPress(()=>{
                        this.props.clickAction();
                    });
                }}
                onPressOut={()=> {
                    this.startPressOutAnimation();
                }}
                activeOpacity={1}
            >
                <Animated.View
                    style={
                        {opacity: this.state.viewOpacityValue.interpolate(
                            {
                                inputRange:[0,1],
                                outputRange:[0,1]
                            }
                        ),
                        scaleY : this.state.viewSizeValue.interpolate(
                            {
                                inputRange:[0, 1],
                                outputRange:[0, 1]
                            }
                        ),
                        transform : [{scale: this.state.scaleValue}]
                        }}
                >
                    {this.props.children}
                </Animated.View>
            </TouchableOpacity>
        );
    }

}
