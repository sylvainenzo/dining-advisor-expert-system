# Data: number of heads in 4 flips, repeated 100 times
x <- 0:4
observed <- c(5, 20, 40, 25, 10)
n_trials <- 4
N <- sum(observed)  # total experiments = 100

# Step 1: Estimate p from the data
p_hat <- sum(x * observed) / (N * n_trials)
p_hat

# Step 2: Expected frequencies under Binomial(4, p_hat)
expected_probs <- dbinom(x, size = n_trials, prob = p_hat)
expected <- N * expected_probs
expected

# Step 3: Chi-square statistic
chi_sq_stat <- sum((observed - expected)^2 / expected)
chi_sq_stat

# Step 4: Degrees of freedom (k - 1 - m), m = 1 parameter estimated
k <- length(observed)
m <- 1
df <- k - 1 - m
df

# Step 5: Critical value and p-value
alpha <- 0.05
critical_value <- qchisq(1 - alpha, df)
critical_value

p_value <- pchisq(chi_sq_stat, df, lower.tail = FALSE)
p_value

# Decision
if (chi_sq_stat > critical_value) {
  print("Reject H0: data does not fit Binomial distribution")
} else {
  print("Fail to reject H0: data is consistent with Binomial distribution")
}
