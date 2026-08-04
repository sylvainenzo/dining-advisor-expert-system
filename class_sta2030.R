library(readxl)
data <- read.csv("/Users/user/Downloads/student+performance/student/student-por.csv", sep = ";")
View(data)

nrow(data)
ncol(data)
# 649 observations
# 33 variables 

#G3is the response variable and studytime is the eplanatory variables
data$studytime <- factor(data$studytime)
str(data$studytime)
#NUMBER 3 
library(dplyr)
data %>%
  group_by(studytime) %>%
  summarise(
    Sample_Size = n(),
    Mean = mean(G3),
    SD = sd(G3)
  )

