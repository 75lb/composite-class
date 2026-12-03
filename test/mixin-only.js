import makeComposite from 'composite-class/mixin'
import Composite from 'composite-class'
import { strict as a } from 'node:assert'

const [test, only, skip] = [new Map(), new Map(), new Map()]

test.set('.add()', function () {
  class Something {}
  class SomethingTree extends makeComposite(Something) {}
  const root = new SomethingTree()
  root.id = 'root'
  let child = root.add(new SomethingTree())
  child.id = 1
  child = root.add(new SomethingTree())
  child.id = 2
  a.equal(root.id, 'root')
  a.equal(root.children[0].id, 1)
  a.equal(root.children[0].parent, root)
  a.equal(root.children[1].id, 2)
  a.equal(root.children[1].parent, root)
})

test.set('.root()', function () {
  class Something {}
  class SomethingTree extends makeComposite(Something) {}
  const tree = new SomethingTree()
  tree.id = 'root'
  let child = tree.add(new SomethingTree())
  child.id = 1
  child = tree.add(new SomethingTree())
  child.id = 2
  a.equal(child.root().id, 'root')
})

test.set('iteration', function () {
  class Something {}
  class SomethingTree extends makeComposite(Something) {}
  const root = new SomethingTree()
  const one = new SomethingTree()
  const two = new SomethingTree()
  root.add(one)
  root.add(two)
  a.deepEqual(Array.from(root), [root, one, two])
})

test.set('isComposite 1', async function () {
  class Something {}
  class SomethingTree extends makeComposite(Something) {}
  const root = new SomethingTree()
  a.ok(SomethingTree.isComposite(root))
})

test.set('isComposite 2: subclass', async function () {
  class Something {}
  class SomethingTree extends makeComposite(Something) {}
  class TestTree extends SomethingTree {}
  const root = new TestTree()
  a.ok(TestTree.isComposite(root))
})

test.set('toJSON', async function () {
  class Something {}
  class SomethingTree extends makeComposite(Something) {}
  const root = new SomethingTree()
  const child1 = new SomethingTree()
  const child2 = new SomethingTree()
  root.id = 'root'
  child1.id = 'child1'
  child2.id = 'child2'
  root.add(child1)
  child1.add(child2)
  const result = JSON.stringify(root)
  a.equal(result, '{"children":[{"children":[{"children":[],"id":"child2"}],"id":"child1"}],"id":"root"}')
})

test.set('dual inheritance', async function () {
  class ClassA extends String {
    classA = true
  }
  class ClassB extends makeComposite(ClassA) {
    classB = true
  }
  const classB = new ClassB()
  a.equal(classB instanceof ClassA, true)
  a.equal(classB.classA, true)
  a.equal(classB.classB, true)
  a.deepEqual(classB.children, [])
  a.equal(ClassB.isComposite(classB), true)
})

export { test, only, skip }
