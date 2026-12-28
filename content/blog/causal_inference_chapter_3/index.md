---
title: "Causal Inference Chapter 3: Making Regression Make Sense"
date: 2026-12-16
tags: ["stats", "causal-inference"]
categories: ["research"]
description: "Notes on chapter 3 of Mostly Harmless Econometrics, part of a series reflecting on the course Experiments and Causal Inference taught by Prof. Jaewon Yoo."
draft: true
---

This post continues the series on the course Experiments and Causal Inference, taught by Prof. Jaewon Yoo. See [Chapter 2](../causal_inference_chapter_2/) for the reading sequence and the experimental ideal.

# Chapter 3: Making Regression Make Sense
In this chapter, we are going to make regression make sense by first understanding the regression fundamentals and then understanding how to interpret regression causally. Thus, we can expect quite a few theorems to be proved, particularly in 3.1. 

## 3.1 Regression Fundamentals
The textbook reviews four properties of regression: 
1. The intimate connection between the population regression function and the conditional expectation function (CEF).
2. How and why regression coefficients change as covariates are added to or removed from the model.
3. The close link between regression and other "control strategies" such as matching.
4. The sampling distribution of regression estimates.

The first property is important because it justifies using regression even when the true relationship is not linear: regression still provides the best linear approximation to the CEF (Theorem 3.1.6). Whether a regression has a causal interpretation is a separate question, which the authors set aside until section 3.2. 

### 3.1.1 Economic Relationships and the Conditional Expectation Function
Before we dive into the details, it might be helpful to keep the following questions in mind to understand why the authors cite a schooling example and follow it with three theorems. We will revisit these questions in the summary section, and I hope the relationships become clearer by then. 
1. Which one is the target and which one is the approximation: the population regression function or the conditional expectation function (CEF)? 

- The CEF is the target, and the population regression function is the best linear approximation to it. The CEF itself does not have to be a straight line. 

2. According to Theorems 3.1.1, 3.1.2, and 3.1.3, why is the CEF the ideal thing to know?

- According to Theorem 3.1.1 (decomposition, $\varepsilon_i$), the CEF is the ideal thing to know because it captures everything $X_i$ has to say about the average of $Y_i$. 
- According to Theorem 3.1.2 (prediction, minimum mean squared error), the CEF is the ideal thing to know because it has the smallest mean squared error among all functions of $X_i$.
- According to Theorem 3.1.3 (analysis of variance, $R^2$), the CEF is the ideal thing to know because it accounts for all the variation in $Y_i$ that $X_i$ can explain. 

Now, let's follow the sequence of the book. In section 3.1.1, the authors start off with the connection between schooling and earnings as an example of "systematic randomness": on average, people with more education earn more than people with less education. This does not mean that schooling causes earnings to increase, but it does mean that schooling predicts earnings, and the CEF summarizes this predictive power. Imagine we were the authors: what would we do if we wanted to show that the CEF summarizes how schooling predicts earnings? We would probably first plot the real earnings data at each level of schooling and then add a layer of the CEF on top of that. If the trend in the real data is similar to that of the CEF, we would be able to persuade the readers. This is exactly what the authors do in Figure 3.1.1. 


![Figure 3.1.1 from Mostly Harmless Econometrics: distributions of log weekly earnings at 4, 8, 12, and 16 years of completed education, with the CEF of average log weekly earnings given schooling drawn as a line of black dots](image.png)

In Figure 3.1.1, the gray shapes are the distributions of log weekly earnings at 4, 8, 12, and 16 years of schooling for white men aged 40-49 in the 1980 Census, and the dashed lines inside the gray shapes mark the means. The black dots are the values of the CEF at different years of schooling. As we can see in the figure, the dashed line moves upward as schooling increases from 4 to 16 years, which is similar to the trend of the black dots. But on second thought, of course the dashed lines at 4, 8, 12, and 16 years of schooling align with the black dots at the same values: they both represent the mean earnings at that level of schooling. This holds by the definition of the CEF, so there is nothing to prove. What does need a proof is how the black dots relate to the overall mean of earnings, which is the law of iterated expectations on pages 24 and 25. 

Page 24: the overall mean of $Y_i$ equals the average of all the black dots, weighted by the share of people at each level of schooling.
$$
E[Y_i] = E\{E[Y_i \mid X_i]\}
$$


Before we get into the derivation, let's understand what this formula wants to prove using a table as an example. 

|  | $Y = 6$ | $Y = 7$ | $g_x$ (row total) |
|---|---|---|---|
| $X = 12$ | 0.4 | 0.2 | 0.6 |
| $X = 16$ | 0.1 | 0.3 | 0.4 |
| $g_y$ (column total) | 0.5 | 0.5 | 1 |

The formula says that the overall mean equals the two-stage version. 
- Overall mean: $E(Y) = 6 \times 0.5 + 7 \times 0.5 = 6.5$
- Two-stage version: 
  1. For $X = 12$: $E(Y \mid X = 12) = 6 \times (0.4 / 0.6) + 7 \times (0.2 / 0.6) \approx 6.33$
  2. For $X = 16$: $E(Y \mid X = 16) = 6 \times (0.1 / 0.4) + 7 \times (0.3 / 0.4) = 6.75$
  3. Weight the groups: $6.33 \times 0.6 + 6.75 \times 0.4 \approx 6.5$ (exactly 6.5 without rounding)


With the example in mind, let's look at the formula on page 25. It is written for continuous variables, so the sums in the table become integrals. 
$$
\begin{aligned}
E\{E[Y_i \mid X_i]\}
&= \int E[Y_i \mid X_i = u]\, g_x(u)\, du && \text{compute the row mean } E[Y_i \mid X_i = u] \text{ and weight it by the row total } g_x(u) \\
&= \int \Big[ \int t\, f_y(t \mid X_i = u)\, dt \Big] g_x(u)\, du && \text{replace the row mean with each } Y \text{ value times its conditional density within the row, integrated} \\
&= \iint t\, f_y(t \mid X_i = u)\, g_x(u)\, du\, dt && \text{by Fubini's theorem, the order of integration can be swapped if the integral of the absolute value is finite} \\
&= \int t \Big[ \int f_y(t \mid X_i = u)\, g_x(u)\, du \Big] dt && \text{pull } t \text{ out of the inner integral, since it does not depend on } u \\
&= \int t \Big[ \int f_{xy}(u, t)\, du \Big] dt && \text{the conditional density of } Y \text{ given } X_i = u \text{ times the row total is the joint density} \\
&= \int t\, g_y(t)\, dt = E[Y_i] && \text{summing the joint density over the rows gives the column total } g_y(t)
\end{aligned}
$$

If we plug the numbers from the table into the formula:
$$
\begin{aligned}
6.5
&= \underbrace{[6 \times (0.4 / 0.6) + 7 \times (0.2 / 0.6)]}_{\approx\, 6.33} \times 0.6 + \underbrace{[6 \times (0.1 / 0.4) + 7 \times (0.3 / 0.4)]}_{=\, 6.75} \times 0.4 \\
&= 6 \times (0.4 / 0.6) \times 0.6 + 6 \times (0.1 / 0.4) \times 0.4 + 7 \times (0.2 / 0.6) \times 0.6 + 7 \times (0.3 / 0.4) \times 0.4 \\
&= 6 \times [(0.4 / 0.6) \times 0.6 + (0.1 / 0.4) \times 0.4] + 7 \times [(0.2 / 0.6) \times 0.6 + (0.3 / 0.4) \times 0.4] \\
&= 6 \times (0.4 + 0.1) + 7 \times (0.2 + 0.3) \\
&= 6 \times 0.5 + 7 \times 0.5
\end{aligned}
$$


We've now shown that the weighted average of the black dots equals the overall mean. But we have not proved that the black dots are the ideal summary of the gray shapes. Imagine we were the authors: what evidence would we present to support our argument? Think of the ML training process. A good prediction model should not leave residuals that are still correlated with the inputs, should have the lowest prediction error, and should set the ceiling on predictive power among all models. The same ideas apply to proving that the CEF is the ideal summary of the relationship between $X_i$ and $Y_i$. Theorems 3.1.1 to 3.1.3 prove that the CEF captures everything $X_i$ has to say about the average of $Y_i$, has the smallest mean squared error, and accounts for all the variation in $Y_i$ that $X_i$ can explain. 

Theorem 3.1.1: The CEF is the ideal thing to know because it captures everything $X_i$ has to say about the average of $Y_i$. 
![Theorem 3.1.1, the CEF decomposition property: Y_i equals E[Y_i given X_i] plus epsilon_i, where epsilon_i is mean independent of X_i and uncorrelated with any function of X_i](image-1.png)

**Proof.**

(i) Prove that $E[\varepsilon_i \mid X_i] = 0$.

Take the expectation of $Y_i = E[Y_i \mid X_i] + \varepsilon_i$ conditional on $X_i$:
$$
E[Y_i \mid X_i] = E\big[E[Y_i \mid X_i] \mid X_i\big] + E[\varepsilon_i \mid X_i]
$$

Since $E[Y_i \mid X_i]$ is the mean of $Y_i$ within the group defined by $X_i$, it is fixed once $X_i$ is known, so conditioning on $X_i$ again leaves it unchanged (e.g., the average height among freshmen is 165 cm; the value stays the same if we condition on freshmen again). Thus,
$$
\begin{aligned}
&E\big[E[Y_i \mid X_i] \mid X_i\big] = E[Y_i \mid X_i] \\
&\Rightarrow E[Y_i \mid X_i] = E[Y_i \mid X_i] + E[\varepsilon_i \mid X_i] \\
&\Rightarrow E[\varepsilon_i \mid X_i] = 0
\end{aligned}
$$

This proves that $\varepsilon_i$ is mean independent of $X_i$: $E[\varepsilon_i \mid X_i] = 0$.

(ii) Prove that $\text{Cov}(h(X_i), \varepsilon_i) = 0$.
$$
\text{Cov}(h(X_i), \varepsilon_i) = E[h(X_i)\,\varepsilon_i] - E[h(X_i)]\,E[\varepsilon_i]
$$

We would like to use $E[\varepsilon_i \mid X_i] = 0$, since we proved it in (i). By the law of iterated expectations (page 24), we can write $E[h(X_i)\,\varepsilon_i] = E\{E[h(X_i)\,\varepsilon_i \mid X_i]\}$, since the overall average equals the average of the group averages. Moreover, $E[h(X_i)\,\varepsilon_i \mid X_i] = h(X_i)\,E[\varepsilon_i \mid X_i]$, since $h(X_i)$ is constant once we condition on $X_i$. By (i), $E[\varepsilon_i \mid X_i] = 0$, so
$$
\begin{aligned}
E[h(X_i)\,\varepsilon_i] &= E\{E[h(X_i)\,\varepsilon_i \mid X_i]\} = E\{h(X_i)\,E[\varepsilon_i \mid X_i]\} = E\{h(X_i) \cdot 0\} = 0 \\
\Rightarrow \text{Cov}(h(X_i), \varepsilon_i) &= 0 - E[h(X_i)]\,E[\varepsilon_i]
\end{aligned}
$$

Applying the law of iterated expectations again to $E[\varepsilon_i]$, and using (i) once more:
$$
\begin{aligned}
E[\varepsilon_i] &= E\{E[\varepsilon_i \mid X_i]\} = E\{0\} = 0 \\
\Rightarrow \text{Cov}(h(X_i), \varepsilon_i) &= 0 - 0 = 0
\end{aligned}
$$

Theorem 3.1.1 therefore tells us that the CEF is the ideal thing to know because it captures everything $X_i$ has to say about the average of $Y_i$. According to (i), the residual has conditional mean zero, $E[\varepsilon_i \mid X_i] = 0$, so knowing $X_i$ tells us nothing about the average of what is left over. Mean independence is weaker than full independence, though: other features of $\varepsilon_i$, such as its variance, can still depend on $X_i$. According to (ii), $\text{Cov}(h(X_i), \varepsilon_i) = 0$, which shows that if we write $Y_i = E[Y_i \mid X_i] + \varepsilon_i$, the covariance between any function of $X_i$ and the residual is zero. This is the key step in showing that the CEF achieves the minimum mean squared error. That last statement leads us to Theorem 3.1.2, which claims that the CEF is the ideal thing to know because it has the smallest mean squared error. 

Theorem 3.1.2: The CEF is the ideal thing to know because it has the smallest mean squared error.
![Theorem 3.1.2, the CEF prediction property: among all functions m(X_i), the CEF minimizes the expected value of (Y_i minus m(X_i)) squared, so it is the MMSE predictor of Y_i given X_i](image-2.png)

**Proof.**

The minimum mean squared error (MMSE) predictor is the function $m$ that minimizes $E[(Y_i - m(X_i))^2]$. We would like to show that this function is the CEF. 

To bring the CEF into the expression, we add and subtract $E[Y_i \mid X_i]$ and then expand the square as $(A + B)^2 = A^2 + 2AB + B^2$:
$$
\begin{aligned}
(Y_i - m(X_i))^2
&= \big[(Y_i - E[Y_i \mid X_i]) + (E[Y_i \mid X_i] - m(X_i))\big]^2 \\
&= (Y_i - E[Y_i \mid X_i])^2 + 2\,(E[Y_i \mid X_i] - m(X_i))\,(Y_i - E[Y_i \mid X_i]) + (E[Y_i \mid X_i] - m(X_i))^2
\end{aligned}
$$

Substituting the CEF residual $\varepsilon_i \equiv Y_i - E[Y_i \mid X_i]$ and taking expectations gives
$$
E[(Y_i - m(X_i))^2] = E[\varepsilon_i^2] + 2\,E\big[(E[Y_i \mid X_i] - m(X_i))\,\varepsilon_i\big] + E\big[(E[Y_i \mid X_i] - m(X_i))^2\big]
$$

- The first term does not involve $m(X_i)$, so its value is the same for every choice of $m$. 
- The second term equals zero by Theorem 3.1.1 (ii), since $2\,(E[Y_i \mid X_i] - m(X_i))$ is a function of $X_i$, that is, an $h(X_i)$, and we showed that $E[h(X_i)\,\varepsilon_i] = 0$. 
- The third term is at least zero, and it equals zero when $m(X_i) = E[Y_i \mid X_i]$. 

To conclude, for any function $m$,
$$
E[(Y_i - m(X_i))^2] = E[\varepsilon_i^2] + E\big[(E[Y_i \mid X_i] - m(X_i))^2\big] \geq E[\varepsilon_i^2]
$$

The smallest possible mean squared error is therefore $E[\varepsilon_i^2]$, and the CEF achieves it. Note that this minimum is generally not zero, because people with the same $X_i$ can still have different $Y_i$. Also, the function $m$ does not have to be linear: the CEF is the best predictor among all functions of $X_i$. 

Theorem 3.1.3: The CEF is the ideal thing to know because it accounts for all the variation in $Y_i$ that $X_i$ can explain.



### 3.1 Summary

## 3.2 Regression and Causality

### 3.2 Summary 

## 3.3 Heterogeneity and Nonlinearity

### 3.3 Summary

## 3.4 Regression Details

### 3.4 Summary
