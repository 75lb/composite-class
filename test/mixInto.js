import Composite from 'composite-class'
import { strict as a } from 'node:assert'

const [test, only, skip] = [new Map(), new Map(), new Map()]

test.set('mixin2', function () {
  class Test {}
  Composite.mixInto(Test)
  const root = new Test()
  const one = new Composite()
  const two = new Composite()
  root.add(one)
  root.add(two)
  a.deepEqual(Array.from(root), [root, one, two])
})

test.set('mixin', function () {
  class Test {}
  Composite.mixInto(Test)
  const root = new Test()
  root.id = 'root'
  let child = root.add(new Composite())
  child.id = 1
  child = root.add(new Composite())
  child.id = 2
  a.equal(root.id, 'root')
  a.equal(root.children[0].id, 1)
  a.equal(root.children[0].parent, root)
  a.equal(root.children[1].id, 2)
  a.equal(root.children[1].parent, root)
})

test.set('mixin from Composite subclass', function () {
  class SubClass extends Composite {}
  class Test {}
  SubClass.mixInto(Test)
  const root = new Test()
  root.id = 'root'
  let child = root.add(new Composite())
  child.id = 1
  child = root.add(new Composite())
  child.id = 2
  a.equal(root.id, 'root')
  a.equal(root.children[0].id, 1)
  a.equal(root.children[0].parent, root)
  a.equal(root.children[1].id, 2)
  a.equal(root.children[1].parent, root)
})

test.set('isComposite 3: mixin', async function () {
  class TestTree {}
  Composite.mixInto(TestTree)
  const root = new TestTree()
  root._initComposite() // required, for now.
  a.ok(Composite.isComposite(root))
  a.ok(TestTree.isComposite(root))
})

test.set('toJSON on a mixin', async function () {
  class TestTree {}
  Composite.mixInto(TestTree)
  const root = new TestTree()
  const child1 = new TestTree()
  const child2 = new TestTree()
  root._initComposite()
  child1._initComposite()
  child2._initComposite()
  root.id = 'root'
  child1.id = 'child1'
  child2.id = 'child2'
  root.add(child1)
  child1.add(child2)
  const result = JSON.stringify(root)
  a.equal(result, '{"children":[{"children":[{"children":[],"id":"child2"}],"id":"child1"}],"id":"root"}')
})

test.set('toJSON on a subclass of a mixin', async function () {
  class TestTree {}
  Composite.mixInto(TestTree)
  class SubClass extends TestTree {}
  const root = new SubClass()
  const child1 = new SubClass()
  const child2 = new SubClass()
  root._initComposite()
  child1._initComposite()
  child2._initComposite()
  root.id = 'root'
  child1.id = 'child1'
  child2.id = 'child2'
  root.add(child1)
  child1.add(child2)
  const result = JSON.stringify(root)
  a.equal(result, '{"children":[{"children":[{"children":[],"id":"child2"}],"id":"child1"}],"id":"root"}')
})

test.set('dual inheritance: mix Composite into a SubClass, all type checks pass', async function () {
  class ClassA {
    classA = true
  }
  class ClassB extends ClassA {
    classB = true
  }
  Composite.mixInto(ClassB)
  const classB = new ClassB()
  a.equal(classB instanceof ClassA, true)
  a.equal(classB instanceof Composite, false)
  a.equal(classB.classA, true)
  a.equal(classB.classB, true)
  classB._initComposite() // TODO: needs to work without this
  a.deepEqual(classB.children, [])
  a.equal(Composite.isComposite(classB), true)
})

export { test, only, skip }
