//Budget Controller

var budgetController = (function() {
    var Expense = function(id, description, value) {
        this.id = id;
        this.description = description;
        this.value = value;
        this.percentages = -1;
    }
    Expense.prototype.calcPercentages = function(totalincome) {
        if (data.totals.inc > 0) { this.percentages = Math.round((this.value / totalincome) * 100) } else {
            this.percentages = -1;
        }

    }
    Expense.prototype.getPercentages = function() {
        return this.percentages
    }

    var Income = function(id, description, value) {
            this.id = id;
            this.description = description;
            this.value = value;
        }
        //we have written this function here for making it private
    var calculateTotals = function(type) {
        var sum = 0;
        data.allItems[type].forEach(function(curr) {

            sum += curr.value;

        });
        data.totals[type] = sum
    }


    var data = {
        allItems: {
            exp: [],
            inc: [],
        },
        totals: {
            exp: 0,
            inc: 0
        },
        budget: 0,
        persentage: -1
    }






    return {
        addItem: function(type, desc, val) {
            var newItem, ID;

            if (data.allItems[type].length > 0) {
                ID = data.allItems[type][data.allItems[type].length - 1].id + 1;
            } else { ID = 0 }



            //creating new Item based on "inc" or "exp"
            if (type === 'exp') {
                newItem = new Expense(ID, desc, val);

            } else if (type === 'inc') {
                newItem = new Income(ID, desc, val);
            };

            //Push it into data structure
            data.allItems[type].push(newItem);

            //return the new element
            return newItem;
        },
        deleteItem: function(type, id) {
            var ids, index
            ids = data.allItems[type].map(function(current) {
                return current.id;
            });
            index = ids.indexOf(id);

            if (index !== -1) {
                data.allItems[type].splice(index, 1)
            }
        },


        calculateBudget: function() {
            //calculate total income and expenses
            calculateTotals('inc');
            calculateTotals('exp');

            //calculate the budget (income-expenses)
            data.budget = data.totals.inc - data.totals.exp

            //calculate the persentage
            if (data.totals.inc > 0) { data.persentage = Math.round((data.totals.exp / data.totals.inc) * 100); }

        },

        calculatePercentages: function() {
            data.allItems.exp.forEach(function(cur) {
                cur.calcPercentages(data.totals.inc);
            })
        },
        getPercentages: function() {
            var allPercentages = data.allItems.exp.map(function(cur) {
                return cur.getPercentages();
            })
            return allPercentages;
        },
        getbudget: function() {
            return {
                budget: data.budget,
                totalExp: data.totals['exp'],
                totalInc: data.totals['inc'],
                persentage: data.persentage
            }
        },
        testing: function() {
            console.log(data)

        }
    }
})();



//UI controller
var UIController = (function() {
    var DOMstrings = {
        inputType: ".add__type",
        inputDescription: ".add__description",
        inputValue: '.add__value',
        inputBtn: '.add__btn',
        incomeContainer: '.income__list',
        expensesContainer: '.expenses__list',
        budgetLabel: '.budget__value',
        incomeLabel: '.budget__income--value',
        expenseLabel: '.budget__expenses--value',
        persentageLabel: '.budget__expenses--percentage',
        itemPercentage: '.item__percentage',
        container: '.container',
        expPercentagesLabel: '.item__percentage',
        budgetTitleMonth: '.budget__title--month'


    };
    var formatNumber = function(num, type) {
        var num = Math.abs(num)
        num = num.toFixed(2)
        var numSplit = num.split('.');
        var int = numSplit[0];
        if (int.length > 3) {
            int = int.substr(0, int.length - 3) + ',' + int.substr(int.length - 3, 3);

        }
        var dec = numSplit[1];
        return (type === 'exp' ? '-' : '+') + ' ' + int + '.' + dec;
    };
    var nodeListForEach = function(list, callback) {
        for (var i = 0; i < list.length; i++) {
            callback(list[i], i)
        }
    };

    return {
        getInput: function() {
            return {
                inputType: document.querySelector(DOMstrings.inputType).value, // will be either inc or exp
                inputDescription: document.querySelector(DOMstrings.inputDescription).value,
                inputValue: parseFloat(document.querySelector(DOMstrings.inputValue).value)
            };
        },
        addListItem: function(obj, type) {
            var html, newhtml, element
                //create HTML string with placeholder text
            if (type === 'inc') {
                element = DOMstrings.incomeContainer;
                html = '<div class="item clearfix" id="inc-%id%"><div class="item__description">%description%</div><div class="right clearfix"><div class="item__value">%value%</div><div class="item__delete"><button class="item__delete--btn"><i class="ion-ios-close-outline"></i></button></div></div></div>'
            } else if (type === 'exp') {
                element = DOMstrings.expensesContainer;
                html = '<div class="item clearfix" id="exp-%id%"><div class="item__description">%description%</div><div class="right clearfix"><div class="item__value">%value%</div><div class="item__percentage">---</div><div class="item__delete"><button class="item__delete--btn"><i class="ion-ios-close-outline"></i></button></div></div></div>'
            }
            //replace placeholder test with some actual data
            newhtml = html.replace('%id%', obj.id)
            newhtml = newhtml.replace('%description%', obj.description);
            newhtml = newhtml.replace('%value%', formatNumber(obj.value, type))
                //insert HTML into the DOM
            document.querySelector(element).insertAdjacentHTML('beforeend', newhtml)
        },
        deleteListItem: function(id) {
            var el = document.getElementById(id);
            el.parentNode.removeChild(el)
        },


        clearList: function() {
            fields = document.querySelectorAll(DOMstrings.inputDescription + ',' + DOMstrings.inputValue);
            fieldsArr = Array.prototype.slice.call(fields);
            fieldsArr.forEach(function(current, index, Array) {
                current.value = ''
                fieldsArr[0].focus();



            });
        },
        displayDate: function() {
            var months, month, year, now;
            now = new Date();
            months = ['January', 'February', 'March', "April", "May", "June", 'July', 'August', 'September', 'October', 'November', 'December'];
            month = now.getMonth();
            year = now.getFullYear();

            document.querySelector(DOMstrings.budgetTitleMonth).textContent =
                months[month] + " " + year
        },
        displayBudget: function(obj) {
            var type
            obj.budget > 0 ? type = 'inc' : type = 'exp'
            document.querySelector(DOMstrings.budgetLabel).textContent = formatNumber(obj.budget, type);
            document.querySelector(DOMstrings.incomeLabel).textContent = formatNumber(obj.totalInc, 'inc');
            document.querySelector(DOMstrings.expenseLabel).textContent = formatNumber(obj.totalExp, 'exp');

            if (obj.persentage > 0) {
                document.querySelector(DOMstrings.persentageLabel).textContent = obj.persentage + '%';

            } else {
                document.querySelector(DOMstrings.persentageLabel).textContent = '--';
            }

        },
        displyaPercentages: function(allPercentages) {
            var fields = document.querySelectorAll(DOMstrings.expPercentagesLabel);

            // forEach function not works on Node(elements of html) list so making own foreach function
            console.log(fields)
            nodeListForEach(fields, function(current, index) {
                current.textContent = allPercentages[index] + "%"

            })
        },
        changedType: function() {
            var fields = document.querySelectorAll('.add__type,.add__value,.add__description,.add__btn')
            console.log(fields)
            nodeListForEach(fields, function(cur) {
                cur.classList.toggle('red-focus');
            });



            // document.querySelector(DOMstrings.inputValue).classList.toggle('red-focus')
            // document.querySelector(DOMstrings.inputDescription).classList.toggle('red-focus')
            // document.querySelector(DOMstrings.inputType).classList.toggle('red-focus')

        },




        getDomstrings: function() { return DOMstrings; },



    };

})();


//Global  App controller
var controller = (function(budgetctrl, UIctrl) {

    var setupEventListeners = function() {
        var DOM = UIController.getDomstrings();

        document.querySelector(DOM.inputBtn).addEventListener('click', ctrlAddItem);
        document.addEventListener('keypress', function(event) {
            if (event.key === 'Enter') {
                ctrlAddItem()
            }

        });
        document.querySelector(DOM.container).addEventListener('click', ctrlDeleteItem);
        document.querySelector(DOM.inputType).addEventListener('change', UIctrl.changedType)
    }
    var updateBudget = function() {
        //Calculate the budget
        budgetctrl.calculateBudget();
        //return the budget
        var budget = budgetctrl.getbudget();
        //display the budget on the UI
        UIctrl.displayBudget(budget);
    };

    var updatePercentages = function() {
        // 1. Calculate percentages

        budgetController.calculatePercentages();
        // 2. Read percentages from the budget controller
        var allPercentages = budgetController.getPercentages();
        //3. Update the UI with new percentages
        UIctrl.displyaPercentages(allPercentages);
    };



    var ctrlAddItem = function() {
        var input, newItem

        //1. Get the field input data
        input = UIctrl.getInput();

        if (input.inputDescription !== '' && !isNaN(input.inputValue) && input.inputValue > 0) { //2. Add item to the budget controller
            newItem = budgetctrl.addItem(input.inputType, input.inputDescription, input.inputValue)


            //3. Add the item to the UI
            UIctrl.addListItem(newItem, input.inputType);

            //4. clear from UI
            UIctrl.clearList();

            //5. calculate and update the budget
            updateBudget();

            //6. Calculate and update the percentages
            updatePercentages();
        };
    }

    //Everything setting to zero
    var starting = {
        budget: 0,
        totalExp: 0,
        totalInc: 0,
        persentage: -1
    }
    var ctrlDeleteItem = function(event) {

            var itemID = event.target.parentNode.parentNode.parentNode.parentNode.id;
            if (itemID) {
                var splitID = itemID.split('-');
                type = splitID[0];
                var ID = parseInt(splitID[1]);


                //1. Delete the itme from the data structure
                budgetctrl.deleteItem(type, ID)

                //2. Delete the item from the UI
                UIctrl.deleteListItem(itemID);
                //3. Update and show the new budget
                updateBudget();

                //4. Calculate and update the percentages
                updatePercentages();
            }
        }
        //display current date and month


    return {
        init: function(UIctrl) {
            console.log('application has started')
            UIctrl.displayDate();
            UIctrl.displayBudget(starting)
            setupEventListeners();
        }
    };


})(budgetController, UIController);

//when relod everything set to zero

controller.init(UIController);