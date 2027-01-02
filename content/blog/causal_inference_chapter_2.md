---
title: "Mostly Harmless Econometrics Chapter 2: A whole new world, a new fantastic point of view"
date: 2026-12-01
tags: ["stats", "causal-inference"]
categories: ["research"]
description: "This post is a reflection on the course Experiments and Causal Inference, taught by Prof. Jaewon Yoo, and the readings are the ones Prof. Yoo suggested. It focuses on putting the formulas together to build a solid understanding."
draft: false
checks: mhe
---

# Materials Reading Sequence 

This post is a reflection on the course Experiments and Causal Inference, taught by Prof. Jaewon Yoo, and the readings are the ones Prof. Yoo suggested. It focuses on putting the formulas together to build a solid understanding. There are three main materials in this course: *The Effect* by Nick Huntington-Klein, *Mostly Harmless Econometrics* by Angrist and Pischke, and *Causal Inference for Statistics, Social, and Biomedical Sciences* by Imbens and Rubin. 

For first-timers, I recommend reading *The Effect* as the main reference and reading the other two when you need more context. *The Effect* is written in a more casual and intuitive way, with daily-life examples. This will help you prepare for concepts such as the potential outcomes framework and counterfactuals, which might be an unfamiliar way of thinking. 

This time, I will go through the readings starting from *Mostly Harmless Econometrics* by Angrist and Pischke, mostly because of how it arranges its content, moving from random assignment through regression and instrumental variables to panel data methods and beyond. The content in these posts is mainly meant to show the complete derivations, so that we can understand how the formulas develop and how they connect with the intuitive understanding. Page numbers refer to the March 2008 manuscript of *Mostly Harmless Econometrics*. 


# Chapter 2: The Experimental Ideal 
Chapter 1 is more philosophical and would be a great reference for people who are writing research proposals for PhD applications. Yet it is skipped in this post, as there are not many formulas to discuss. 


## 2.1 Selection Problem 
For a causal relationship to be established, we need to know the difference between the outcome with treatment and the outcome without treatment for the same individual, which is $Y_{1i} - Y_{0i}$, written as formula 1. However, in the real world, we can only infer causal effects from the observed data, which consists of the baseline outcome + the treatment effect for those who are treated, written as formula 2. The baseline outcome can be thought of as what would happen to the individual without treatment, such as the health a patient would have had without going to the hospital. 

Formula 1: Causal effect at the individual level

$$
Y_{1i} - Y_{0i}
$$

Formula 2: Observed outcome at the individual level

$$
\begin{aligned}
&Y_i = Y_{0i} + (Y_{1i} - Y_{0i})\,D_i \qquad \text{where } D_i \in \{0, 1\} \text{ is the treatment indicator} \\
&\text{when } D_i = 1\text{:} \quad Y_i = Y_{0i} + (Y_{1i} - Y_{0i}) \cdot 1 = Y_{1i} \\
&\text{when } D_i = 0\text{:} \quad Y_i = Y_{0i} + (Y_{1i} - Y_{0i}) \cdot 0 = Y_{0i}
\end{aligned}
$$

Now, at the population level, we can use formula 2 to rewrite the difference in average observed outcomes between the treated and the untreated, which is written as formula 3. However, as we rewrite the formula, we can see that this is not a causal effect, because its two terms come from different groups, $D_i = 1$ and $D_i = 0$. 

Formula 3: Observed difference in averages

$$
\begin{aligned}
&E[Y_i \mid D_i = 1] - E[Y_i \mid D_i = 0] \\
&\text{by formula 2, } Y_i = Y_{1i} \text{ when } D_i = 1 \text{ and } Y_i = Y_{0i} \text{ when } D_i = 0 \text{, so we can rewrite it as} \\
&\Rightarrow E[Y_{1i} \mid D_i = 1] - E[Y_{0i} \mid D_i = 0]
\end{aligned}
$$

To calculate the causal effect for the same group, let's address the first term by subtracting $E[Y_{0i} \mid D_i = 1]$ to construct the causal effect for $D_i = 1$. However, we need to add $E[Y_{0i} \mid D_i = 1]$ back to the formula to keep the equality (adding zero). Therefore, we can rewrite the formula as formula 4. 

Formula 4 now consists of two parts. The first part is the average causal effect for the treated group ($D_i = 1$). The second part is the difference between the baseline outcomes for $D_i = 1$ and $D_i = 0$. In *Mostly Harmless Econometrics*, the second part is called selection bias. 

Formula 4: Observed difference in averages = effect on the treated + selection bias 

$$
\begin{aligned}
&E[Y_{1i} \mid D_i = 1] - E[Y_{0i} \mid D_i = 0] \\
&\text{subtract } E[Y_{0i} \mid D_i = 1] \text{ and add it back, we have} \\
&\Rightarrow \underbrace{E[Y_{1i} \mid D_i = 1] - E[Y_{0i} \mid D_i = 1]}_{\text{effect on the treated}} + \underbrace{E[Y_{0i} \mid D_i = 1] - E[Y_{0i} \mid D_i = 0]}_{\text{selection bias}}
\end{aligned}
$$

Angrist and Pischke name the second part selection bias without dwelling on the term, but the hospital example they provide shows why the name fits. In the example, the authors mention "Because the sick are more likely than the healthy to seek treatment, those who were hospitalized have worse $Y_{0i}$'s, making selection bias negative in this example". The quote implies that one's baseline affects one's selection of treatment, which might be the reason why the second part is called selection bias. 

### 2.1 Summary 
In short, in this section, formula 1 defines the causal effect at the individual level, and formula 2 shows that the observed outcome can be written as the baseline outcome + the causal effect for those who are treated. Then we move from the individual level to the population level. We use formula 2 to rewrite the observed difference in averages between the treated and the untreated, which is formula 3. However, we can't calculate the causal effect for the same group just by substitution. Therefore, we need to add and subtract $E[Y_{0i} \mid D_i = 1]$. Formula 4 shows how the observed difference in averages can also be written as the causal effect on the treated + baseline outcome difference (selection bias, as it is called in *Mostly Harmless Econometrics*).

## 2.2 Random Assignment Solves the Selection Problem 
Random assignment is widely used even without knowledge of causal inference. For example, in a clinical trial, patients are randomly assigned to treatment and control groups. This is because random assignment can solve the selection problem. In this section, we derive mathematically how random assignment solves the selection problem. 

According to formula 4, the second part is the selection bias. If we can make the second part equal to zero, then we can calculate the causal effect for the same group without any bias. That means we need to make $E[Y_{0i} \mid D_i = 1] = E[Y_{0i} \mid D_i = 0]$. In other words, the average baseline outcomes for the treatment group and the control group should be equal.

Formula 5: Selection bias equals zero 

$$
\begin{aligned}
&E[Y_{1i} \mid D_i = 1] - E[Y_{0i} \mid D_i = 1] + E[Y_{0i} \mid D_i = 1] - E[Y_{0i} \mid D_i = 0] && \text{(formula 4)} \\
&\text{when } E[Y_{0i} \mid D_i = 1] = E[Y_{0i} \mid D_i = 0] \text{, we have} \\
&\Rightarrow E[Y_{1i} \mid D_i = 1] - E[Y_{0i} \mid D_i = 1]
\end{aligned}
$$

But how is $E[Y_{0i} \mid D_i = 1] = E[Y_{0i} \mid D_i = 0]$ related to random assignment? The logic runs in one direction:

1. Random assignment, $\{Y_{0i},\,Y_{1i}\} \perp D_i$, most directly ensures that the potential outcomes are independent of the treatment, $P(Y_{0i}, Y_{1i} \mid D_i) = P(Y_{0i}, Y_{1i})$, which is just a variation of the definition of independence, $P(A \mid B) = P(A)$.
2. Independence implies that the averages are the same in both groups: $E[Y_{0i} \mid D_i = 1] = E[Y_{0i}] \quad\text{and}\quad E[Y_{0i} \mid D_i = 0] = E[Y_{0i}]$.
3. Therefore $E[Y_{0i} \mid D_i = 1] = E[Y_{0i} \mid D_i = 0]$, and the selection bias is zero.

The reverse does not hold: equal averages do not imply full independence. Zero selection bias only requires step 3, but random assignment is the most direct way to guarantee it. 

Independence also buys us one more step. Because $Y_{1i}$ is independent of $D_i$ as well, the effect on the treated equals the average treatment effect for the whole population:

Formula 5.1: Under random assignment, the effect on the treated equals the average treatment effect

$$
E[Y_{1i} \mid D_i = 1] - E[Y_{0i} \mid D_i = 1] = E[Y_{1i} - Y_{0i} \mid D_i = 1] = E[Y_{1i} - Y_{0i}]
$$

This is a second payoff of random assignment: the simple difference in group averages tells us the causal effect not just for those who happened to be treated, but for a randomly chosen individual from the population. 

### 2.2 Summary 
In the previous section, we derived the selection bias term, and in this section we showed that selection bias equals zero when the average no-treatment potential outcome $Y_{0i}$ is the same for the treated and the untreated. Random assignment guarantees this by making the potential outcomes independent of treatment $D_i$ (independence is sufficient, though not strictly required). In plain words, whether a participant receives the treatment is unrelated to their potential outcomes, which makes the groups' baselines the same on average, so the difference in average outcomes measured afterwards can be attributed to the treatment itself. On top of that, the effect on the treated then equals the population average treatment effect (formula 5.1). 


## 2.3 Regression Analysis 
The way I personally think about how the regression model is formulated is to see the formula as another form that represents baseline outcome + treatment effect + a leftover term that appears when we add and subtract the same value. Following the textbook, we first assume that the treatment effect is the same for everyone, $Y_{1i} - Y_{0i} = \rho$, a constant. Without this assumption, $Y_{1i} - Y_{0i}$ would differ across individuals and could not be a single coefficient. 

Formula 6: Regression model derivation

$$
\begin{aligned}
&\text{start from formula 2:} \\
&Y_i = Y_{0i} + (Y_{1i} - Y_{0i})\,D_i \\
&\text{assume a constant effect } Y_{1i} - Y_{0i} = \rho \text{, then add and subtract } E[Y_{0i}] \text{ on the right-hand side:} \\
&Y_i = \underbrace{E[Y_{0i}]}_{\alpha} + \underbrace{(Y_{1i} - Y_{0i})}_{\rho}\,D_i + \underbrace{Y_{0i} - E[Y_{0i}]}_{\eta_i}
\end{aligned}
$$

The most familiar form of a regression line is $y = ax + b$, and if we think of the regression model at the individual level, we get $y_i = ax_i + b + e_i$. The former is the average line across all observations, whereas the latter represents an individual data point on the chart. 

The regression model $y_i = b + ax_i + e_i$ can thus be seen as $Y_i = \alpha + \rho\,D_i + \eta_i$, where $\alpha$ represents the expected value of the baseline outcome $E[Y_{0i}]$, $\rho$ is the treatment effect $Y_{1i} - Y_{0i}$, which, as assumed above, is the same for every individual (a constant treatment effect), and $\eta_i$ indicates the deviation of observation $i$ from the average, $Y_{0i} - E[Y_{0i}]$. Formula 2.3.1 on page 17 of *Mostly Harmless Econometrics* illustrates the derivation. Angrist and Pischke call it the short regression later in section 2.3, because it is compared with a "longer" version, which includes more covariates (or controls) in statistical terms, or more features in machine learning terms. 

Formula 7: Short regression model written with symbols 

$$
Y_i = \alpha + \rho\,D_i + \eta_i
$$

Now, let's use formula 7 to write the difference in average outcomes between the treated and the untreated. The treatment effect $\rho$ separates out, with one term left over. 

Formula 8: Observed difference in averages using the regression model

$$
\begin{aligned}
&E[Y_i \mid D_i = 1] - E[Y_i \mid D_i = 0] \\
&= \alpha + \rho + E[\eta_i \mid D_i = 1] - \big(\alpha + E[\eta_i \mid D_i = 0]\big) \\
&= \rho + \big(E[\eta_i \mid D_i = 1] - E[\eta_i \mid D_i = 0]\big)
\end{aligned}
$$

This leaves us with $E[\eta_i \mid D_i = 1] - E[\eta_i \mid D_i = 0]$. To explain the leftover term intuitively, we replace $\eta_i$ with $Y_{0i} - E[Y_{0i}]$. Since $E[Y_{0i}]$ is a constant, conditioning on $D_i$ leaves it unchanged. 

Formula 9: Selection bias from the regression model and the potential outcome model

$$
\begin{aligned}
E[\eta_i \mid D_i = 1] &= E[Y_{0i} \mid D_i = 1] - E\big[E[Y_{0i}] \mid D_i = 1\big] \\
&= E[Y_{0i} \mid D_i = 1] - E[Y_{0i}] \\[4pt]
E[\eta_i \mid D_i = 0] &= E[Y_{0i} \mid D_i = 0] - E\big[E[Y_{0i}] \mid D_i = 0\big] \\
&= E[Y_{0i} \mid D_i = 0] - E[Y_{0i}] \\[4pt]
E[\eta_i \mid D_i = 1] - E[\eta_i \mid D_i = 0] &= E[Y_{0i} \mid D_i = 1] - E[Y_{0i}] - \big(E[Y_{0i} \mid D_i = 0] - E[Y_{0i}]\big) \\
&= E[Y_{0i} \mid D_i = 1] - E[Y_{0i} \mid D_i = 0]
\end{aligned}
$$

According to formula 9, we now know that the leftover term can be expressed as $E[Y_{0i} \mid D_i = 1] - E[Y_{0i} \mid D_i = 0]$, which is exactly the selection bias mentioned in formula 4. The textbook states that *"Thus, selection bias amounts to correlation between the regression error term, $\eta_i$, and the regressor, $D_i$."* In plain words, selection bias shows up as a correlation between $\eta_i$ and $D_i$, and it keeps the sign of that correlation: if people with worse baselines are more likely to be treated, the correlation is negative and so is the selection bias, as in the hospital example. If selection bias equals zero, it means that knowing $D_i$ tells us nothing about the average of $\eta_i$ (they are uncorrelated), although $D_i$ could still be related to other features of $\eta_i$, such as its spread. 

The textbook then notes that, since $E[\eta_i \mid D_i = 1] - E[\eta_i \mid D_i = 0] = E[Y_{0i} \mid D_i = 1] - E[Y_{0i} \mid D_i = 0]$ (our formula 9), *"this correlation reflects the difference in (no-treatment) potential outcomes between those who get treated and those who don't"*. This sentence connects the potential outcomes framework with the correlation. That means the correlation between $\eta_i$ and $D_i$ can be interpreted as selection bias: how the treated would have done without treatment compared with how the untreated did. 

In section 2.3, we encounter another form of the formula: the long regression. The long regression looks familiar to anyone who has trained an ML model, where adding features is the usual way to improve predictive power. In the context of an experiment, Angrist and Pischke give two reasons for adding controls. First, precision: if $D_i$ is randomly assigned, covariates are uncorrelated with it, so including them barely changes the estimate of $\rho$ (the long-regression estimate will be close to the short-regression one), but they explain part of the variation in $Y_i$, which shrinks the residual variance and makes the estimate of $\rho$ more precise (smaller standard errors). Second, conditional randomization: in the STAR experiment, students were randomly assigned to classes within schools, so school effects need to be controlled for. Using controls to remove selection bias when treatment is not randomly assigned, that is, when treatment is only as good as randomly assigned once we condition on $X_i$, is the topic of chapter 3. Either way, the goal is a credible estimate of $\rho$, not prediction for its own sake: a model can predict well and still give a biased $\rho$. Here, $X_i'\gamma$ represents the feature set and is shorthand for $\gamma_1 X_{1i} + \gamma_2 X_{2i} + \dots$, with one coefficient for each control.

Formula 10: Long regression 

$$
Y_i = \alpha + \rho\,D_i + X_i'\gamma + \eta_i
$$

### 2.3 Summary
In this section, we showed that regression models can be used to explain the treatment effect and selection bias. In formula 6, we built a model that captures the slope and the error term using the potential outcomes framework. In formula 7, we represented the short regression formula with symbols. With the regression model in hand, we showed how the slope can be seen as the treatment effect in formula 8 and how selection bias is the difference in the error term's average between the treated and the untreated (equivalently, its correlation with the treatment) in formula 9. In formula 10, we added controls to the regression model to form a long regression, which in an experiment mainly improves precision and accounts for randomization within groups (and, as chapter 3 will show, can remove selection bias when treatment is not randomly assigned). Why bother spending time and effort elaborating the connection between potential outcomes and the regression model? First, this is vital because regression has been broadly used in descriptive analysis, and the connection shown here tells us when a regression coefficient can be read as a causal effect rather than only a correlation: when selection bias is zero, through random assignment or through conditioning on the right controls. Second, this makes regression useful for estimating treatment effects when random assignment is not possible. 

