x <- c(1,1.1,1.2,1.3,1.4,1.5,1.6,1.7,1.8,1.9,2.0)
y <- c(8.1,7.8,8.5,9.8,9.5,8.9,8.6,10.2,9.3,9.2,10.5)

sugar_data <- data.frame(Temperature = x, Converted_Sugar = y)

## i. Least squares regression line
model <- lm(Converted_Sugar ~ Temperature, data = sugar_data)
summary(model)

dotplot(sugar_data$Temperature, sugar_data$Converted_Sugar, main = "Converted Sugar vs Temperature", xlab = "Temperature", ylab = "Converted Sugar")
## iii. Correlation test (also confirms part ii, since t-values match)
cor.test(sugar_data$Temperature, sugar_data$Converted_Sugar)


library(ggplot2)
ggplot(sugar_data, aes(x = Temperature, y = Converted_Sugar)) +
  geom_point()+geom_line(aes(y = predict(model)), color = "blue") 


x=sum(dbinom(0:3, size=10, prob=0.5))
x
